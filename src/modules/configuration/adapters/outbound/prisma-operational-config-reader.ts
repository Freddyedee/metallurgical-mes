/**
 * Adaptador PostgreSQL/Prisma de `OperationalConfigReader` (M 0.3 / RF-006 / D-06).
 *
 * Resuelve la revisión vigente a la fecha `asOf ?? new Date()`:
 * `effectiveFrom <= targetDate`, ordenada por `effectiveFrom DESC, revision DESC`.
 */
import type { PrismaClient } from "@prisma/client";
import { getActivePrismaClient } from "@/infrastructure/database/prisma-transaction-context";
import {
  OperationalConfigReaderError,
  type OperationalConfigReader,
  type OperationalParametersDto,
} from "@/modules/configuration/ports/inbound/operational-config-reader";
import { toDecimalString } from "@/shared/decimal/decimal";

export class PrismaOperationalConfigReader implements OperationalConfigReader {
  constructor(private readonly prisma: PrismaClient) {}

  async getOperationalParameters(asOf?: Date): Promise<OperationalParametersDto> {
    const targetDate = asOf ?? new Date();
    if (!(targetDate instanceof Date) || Number.isNaN(targetDate.getTime())) {
      throw new OperationalConfigReaderError(
        "VALIDATION_ERROR",
        "La fecha de consulta (asOf) de parámetros operativos no es válida.",
        { asOf: "Debe ser una instancia Date válida." },
      );
    }

    const db = getActivePrismaClient(this.prisma);
    const record = await db.operationalParameters.findFirst({
      where: {
        effectiveFrom: {
          lte: targetDate,
        },
      },
      orderBy: [{ effectiveFrom: "desc" }, { revision: "desc" }],
      include: {
        shifts: { orderBy: { sequence: "asc" } },
        impurityThresholds: { orderBy: { elementSymbol: "asc" } },
        instrumentSigmas: { orderBy: { variableKey: "asc" } },
      },
    });

    if (!record) {
      throw new OperationalConfigReaderError(
        "NOT_FOUND",
        `No existe ninguna revisión vigente de parámetros operativos para la fecha ${targetDate.toISOString()}.`,
      );
    }

    return Object.freeze({
      id: record.id,
      revision: record.revision,
      effectiveFrom: new Date(record.effectiveFrom.getTime()),
      plantTimeZone: record.plantTimeZone,
      bihoraryPeriodMinutes: record.bihoraryPeriodMinutes,
      dailyCutTime: record.dailyCutTime,
      unexplainedLossThresholdPct: toDecimalString(record.unexplainedLossThresholdPct.toFixed(), 4),
      tareTolerancePct: toDecimalString(record.tareTolerancePct.toFixed(), 4),
      gradeDiscrepancyTolerancePct: toDecimalString(
        record.gradeDiscrepancyTolerancePct.toFixed(),
        4,
      ),
      underflowAssayMaxAgeHours: record.underflowAssayMaxAgeHours,
      commercialMoistureLimitPct: toDecimalString(record.commercialMoistureLimitPct.toFixed(), 4),
      reason: record.reason,
      createdByUserId: record.createdByUserId,
      createdAt: new Date(record.createdAt.getTime()),
      shifts: Object.freeze(
        record.shifts.map((shift) =>
          Object.freeze({
            id: shift.id,
            sequence: shift.sequence,
            name: shift.name,
            startTime: shift.startTime,
            durationMinutes: shift.durationMinutes,
          }),
        ),
      ),
      impurityThresholds: Object.freeze(
        record.impurityThresholds.map((threshold) =>
          Object.freeze({
            id: threshold.id,
            elementSymbol: threshold.elementSymbol,
            thresholdValue: toDecimalString(threshold.thresholdValue.toFixed(), 6),
          }),
        ),
      ),
      instrumentSigmas: Object.freeze(
        record.instrumentSigmas.map((sigma) =>
          Object.freeze({
            id: sigma.id,
            variableKey: sigma.variableKey,
            sigma: toDecimalString(sigma.sigma.toFixed(), 8),
            kind: sigma.kind,
          }),
        ),
      ),
    });
  }
}
