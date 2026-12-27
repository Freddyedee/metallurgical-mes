/**
 * Adaptador PostgreSQL/Prisma de `HoldupCertificateRepository` (DA-003, DA-006).
 *
 * Participa en la transacción activa para que la auditoría se guarde junto al certificado (RQ-03).
 * Sin borrado físico: `mes_app` no tiene `DELETE`.
 */
import { Prisma, type PrismaClient } from "@prisma/client";

import {
  getActivePrismaClient,
  hasActiveTransaction,
  runWithTransactionClient,
} from "@/infrastructure/database/prisma-transaction-context";
import {
  HoldupPersistenceError,
  type HoldupCertificateChanges,
  type HoldupCertificateRecord,
  type HoldupCertificateRepository,
  type HoldupVesselRecord,
  type NewHoldupCertificate,
} from "@/modules/balance/ports/outbound/holdup/holdup-certificate-repository";

import {
  CERTIFICATE_INCLUDE,
  toCertificate,
  toDate,
  toGradeData,
  toReadingData,
  toVesselData,
} from "./holdup-certificate-mapper";

function mapUniqueError(error: unknown): unknown {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") {
    return error;
  }
  const target = String(error.meta?.target ?? "");
  if (target.includes("thickener_id") && target.includes("production_date")) {
    return new HoldupPersistenceError("VESSEL_ALREADY_CERTIFIED", "El espesador ya fue cubicado ese día");
  }
  if (target.includes("circuit_id")) {
    return new HoldupPersistenceError("CERTIFICATE_EXISTS", "El corte del circuito ya está certificado");
  }
  if (target.includes("sequence") || target.includes("code")) {
    return new HoldupPersistenceError("SEQUENCE_TAKEN", "La secuencia del día ya está asignada");
  }
  return error;
}

function contentRemoved(): HoldupPersistenceError {
  return new HoldupPersistenceError(
    "CONTENT_REMOVED",
    "La edición no puede cambiar los espesadores ni quitar metales",
  );
}

export class PrismaHoldupCertificateRepository implements HoldupCertificateRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<HoldupCertificateRecord | null> {
    const row = await getActivePrismaClient(this.prisma).holdupCertificate.findUnique({
      where: { id },
      include: CERTIFICATE_INCLUDE,
    });
    return row === null ? null : toCertificate(row);
  }

  async findByCircuitAndDate(circuitId: string, productionDate: string) {
    const row = await getActivePrismaClient(this.prisma).holdupCertificate.findUnique({
      where: { circuitId_productionDate: { circuitId, productionDate: toDate(productionDate) } },
      include: CERTIFICATE_INCLUDE,
    });
    return row === null ? null : toCertificate(row);
  }

  async list(filter: { circuitId?: string; fromDate: string; toDate: string }) {
    const rows = await getActivePrismaClient(this.prisma).holdupCertificate.findMany({
      where: {
        circuitId: filter.circuitId,
        productionDate: { gte: toDate(filter.fromDate), lte: toDate(filter.toDate) },
      },
      orderBy: [{ productionDate: "asc" }, { sequence: "asc" }],
      include: CERTIFICATE_INCLUDE,
    });
    return rows.map(toCertificate);
  }

  async nextSequence(productionDate: string): Promise<number> {
    const { _max } = await getActivePrismaClient(this.prisma).holdupCertificate.aggregate({
      where: { productionDate: toDate(productionDate) },
      _max: { sequence: true },
    });
    return (_max.sequence ?? 0) + 1;
  }

  async create(certificate: NewHoldupCertificate): Promise<HoldupCertificateRecord> {
    const { vessels, productionDate, ...header } = certificate;
    try {
      const row = await getActivePrismaClient(this.prisma).holdupCertificate.create({
        data: {
          ...header,
          productionDate: toDate(productionDate),
          vessels: {
            create: vessels.map((vessel) => ({
              ...toVesselData(vessel),
              grades: { create: vessel.grades.map(toGradeData) },
            })),
          },
        },
        include: CERTIFICATE_INCLUDE,
      });
      return toCertificate(row);
    } catch (error) {
      throw mapUniqueError(error);
    }
  }

  async update(changes: HoldupCertificateChanges): Promise<HoldupCertificateRecord> {
    if (hasActiveTransaction()) {
      return this.applyChanges(changes);
    }
    return this.prisma.$transaction((tx) => runWithTransactionClient(tx, () => this.applyChanges(changes)));
  }

  private async applyChanges(changes: HoldupCertificateChanges): Promise<HoldupCertificateRecord> {
    const db = getActivePrismaClient(this.prisma);
    // Primero se reclama la revisión: bloquea la fila frente a otra edición simultánea.
    const claimed = await db.holdupCertificate.updateMany({
      where: { id: changes.id, revision: changes.expectedRevision },
      data: {
        revision: { increment: 1 },
        updatedByUserId: changes.updatedByUserId,
        updatedAt: changes.updatedAt,
      },
    });
    if (claimed.count !== 1) {
      throw new HoldupPersistenceError("REVISION_CONFLICT", "El certificado cambió; revise la versión actual");
    }

    const stored = await db.holdupVesselMeasurement.findMany({
      where: { certificateId: changes.id },
      include: { grades: true },
    });
    if (stored.length !== changes.vessels.length) {
      throw contentRemoved();
    }
    for (const current of stored) {
      const vessel = changes.vessels.find((item) => item.vesselId === current.thickenerId);
      const symbols = new Set(vessel?.grades.map((grade) => grade.elementSymbol));
      if (vessel === undefined || current.grades.some((grade) => !symbols.has(grade.elementSymbol))) {
        throw contentRemoved();
      }
      await this.updateVessel(current.id, vessel);
    }

    const updated = await db.holdupCertificate.findUniqueOrThrow({
      where: { id: changes.id },
      include: CERTIFICATE_INCLUDE,
    });
    return toCertificate(updated);
  }

  /** La geometría congelada no se reescribe: solo lecturas, resultados y leyes. */
  private async updateVessel(measurementId: string, vessel: HoldupVesselRecord): Promise<void> {
    const db = getActivePrismaClient(this.prisma);
    await db.holdupVesselMeasurement.update({ where: { id: measurementId }, data: toReadingData(vessel) });
    for (const grade of vessel.grades.map(toGradeData)) {
      await db.holdupVesselGrade.upsert({
        where: { measurementId_elementSymbol: { measurementId, elementSymbol: grade.elementSymbol } },
        update: grade,
        create: { ...grade, measurementId },
      });
    }
  }
}
