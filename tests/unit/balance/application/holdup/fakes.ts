/** Dobles en memoria de los contratos que consumen los casos de uso de RF-025. */
import type { AuditEvent } from "@/modules/audit/ports/inbound/audit-writer";
import type { CertifyHoldupInput, HoldupVesselInput } from "@/modules/balance/application/dto/holdup/holdup-dto";
import { GetHoldupFormOptions } from "@/modules/balance/application/use-cases/holdup/get-holdup-form-options";
import { PreviewCorrection } from "@/modules/balance/application/use-cases/holdup/preview-correction";
import { PreviewHoldup } from "@/modules/balance/application/use-cases/holdup/preview-holdup";
import { CertifyHoldup } from "@/modules/balance/application/use-cases/holdup/certify-holdup";
import { GetHoldup } from "@/modules/balance/application/use-cases/holdup/get-holdup";
import { PrepareHoldup } from "@/modules/balance/application/use-cases/holdup/prepare-holdup";
import { UpdateHoldup } from "@/modules/balance/application/use-cases/holdup/update-holdup";
import {
  HoldupPersistenceError,
  type HoldupCertificateRecord,
  type HoldupCertificateRepository,
  type NewHoldupCertificate,
} from "@/modules/balance/ports/outbound/holdup/holdup-certificate-repository";
import type { OperationalParametersDto } from "@/modules/configuration/ports/inbound/operational-config-reader";
import type { CircuitTopologyDto, MasterDataQueryService } from "@/modules/master-data/ports/inbound/master-data-query-service";
import type { OperationsQueryService } from "@/modules/operations/ports/inbound/operations-query-service";
import { toDecimalString } from "@/shared/decimal/decimal";

export const d = (value: string) => toDecimalString(value);
export const DAY = "2026-12-20";

export class InMemoryRepository implements HoldupCertificateRepository {
  records: HoldupCertificateRecord[] = [];
  takenSequences = 0;

  async findById(id: string) {
    return this.records.find((record) => record.id === id) ?? null;
  }
  async findByCircuitAndDate(circuitId: string, productionDate: string) {
    return (
      this.records.find((r) => r.circuitId === circuitId && r.productionDate === productionDate) ?? null
    );
  }
  async list() {
    return this.records;
  }
  async nextSequence(productionDate: string) {
    return this.records.filter((record) => record.productionDate === productionDate).length + 1;
  }
  async create(certificate: NewHoldupCertificate) {
    if (this.takenSequences > 0) {
      this.takenSequences -= 1;
      throw new HoldupPersistenceError("SEQUENCE_TAKEN", "secuencia tomada");
    }
    const record: HoldupCertificateRecord = {
      ...certificate,
      id: `certificate-${this.records.length + 1}`,
      status: "INVENTARIO_TRANSITO_CUBICADO",
      updatedByUserId: null,
      updatedAt: null,
      revision: 1,
    };
    this.records.push(record);
    return record;
  }
  async update(changes: Parameters<HoldupCertificateRepository["update"]>[0]) {
    const index = this.records.findIndex((record) => record.id === changes.id);
    const updated: HoldupCertificateRecord = {
      ...this.records[index],
      vessels: changes.vessels,
      updatedByUserId: changes.updatedByUserId,
      updatedAt: changes.updatedAt,
      revision: changes.expectedRevision + 1,
    };
    this.records[index] = updated;
    return updated;
  }
}

const geometry = {
  diameterM: d("12"),
  cylinderHeightM: d("3.2"),
  coneHeightM: d("1.8"),
  maxBedHeightM: d("2.5"),
};

export function createWorld() {
  const state = {
    allowed: true,
    sealedDays: new Set<string>(),
    now: new Date("2026-12-27T12:00:00.000Z"),
    hasSummary: true,
    topology: {
      circuit: { id: "circuit-1", code: "CIR-FLOT-01", status: "ACTIVO" },
      vessels: [
        {
          id: "vessel-1",
          code: "ESP-CONC-01",
          stream: "CONCENTRADO",
          includeInDeltaI: true,
          status: "ACTIVO",
          ...geometry,
        },
      ],
      reagents: [],
    } as unknown as CircuitTopologyDto,
    elements: [
      { symbol: "Cu", classification: "METAL_VALIOSO", baseUnit: "%", minRange: "0", maxRange: "100" },
      { symbol: "Hg", classification: "METAL_VALIOSO", baseUnit: "ppm", minRange: "0", maxRange: "100" },
    ],
    circuits: [
      { id: "circuit-1", code: "CIR-FLOT-01", name: "Uno", status: "ACTIVO" },
      { id: "circuit-2", code: "CIR-FLOT-02", name: "Dos", status: "EN_MANTENIMIENTO" },
      { id: "circuit-3", code: "CIR-FLOT-03", name: "Tres", status: "INACTIVO" },
    ],
    audit: [] as AuditEvent[],
    requestedCircuits: [] as string[],
  };
  const repository = new InMemoryRepository();
  const deps = {
    authorizationService: {
      authorize: async () => {
        if (!state.allowed) {
          throw Object.assign(new Error("denegado"), { code: "FORBIDDEN" });
        }
        return { actorId: "user-1", actorRole: "METALLURGIST" as const };
      },
    },
    masterData: {
      getCircuitTopology: async (id: string) => (id === "circuit-1" ? state.topology : null),
      getActiveElements: async () => state.elements,
      getCircuits: async () => state.circuits,
    } as unknown as MasterDataQueryService,
    operationalConfig: {
      getOperationalParameters: async () =>
        ({ revision: 1, dailyCutTime: "06:00", plantTimeZone: "America/Caracas" }) as OperationalParametersDto,
    },
    operations: {
      areAllShiftsClosed: async () => true,
      getProductionLotsByPeriod: async () => [
        { circuitCode: "CIR-FLOT-01", primaryElementSymbol: "Cu", officialTms: d("10"), gradePct: d("20") },
        { circuitCode: "CIR-FLOT-01", primaryElementSymbol: "Cu", officialTms: d("20"), gradePct: d("26") },
      ],
      getPeriodOperationalSummary: async (_range: unknown, circuitId: string) => {
        state.requestedCircuits.push(circuitId);
        if (!state.hasSummary) {
          return null;
        }
        return {
          thickenerClosingReadings: [
            {
              vesselCode: "ESP-CONC-01",
              bedHeightM: d("1.6"),
              pulpDensityGPerCm3: d("1.665"),
              underflowSolidsPct: d("63.01"),
              gradeCuPct: d("25"),
              gradeSource: "ESTIMADA",
            },
          ],
        };
      },
    } as unknown as OperationsQueryService,
    balanceStatus: {
      isPeriodBalanceCertified: async (day: string) => state.sealedDays.has(day),
    },
    repository,
    auditWriter: {
      write: async (event: AuditEvent) => {
        state.audit.push(event);
      },
    },
    transactionRunner: { runInTransaction: <T>(work: () => Promise<T>) => work() },
    clock: { now: () => state.now },
  };
  return {
    state,
    repository,
    certify: new CertifyHoldup(deps),
    update: new UpdateHoldup(deps),
    prepare: new PrepareHoldup(deps),
    get: new GetHoldup(deps),
    preview: new PreviewHoldup(deps),
    correction: new PreviewCorrection(deps),
    options: new GetHoldupFormOptions(deps),
  };
}

export function vesselInput(overrides: Partial<HoldupVesselInput> = {}): HoldupVesselInput {
  return {
    vesselId: "vessel-1",
    bedHeightM: d("1.6"),
    pulpDensityGPerCm3: d("1.665"),
    solidsPct: d("63.01"),
    grades: [{ elementSymbol: "Cu", grade: d("25"), source: "ESTIMADA" }],
    ...overrides,
  };
}

export function certifyInput(overrides: Partial<CertifyHoldupInput> = {}): CertifyHoldupInput {
  return {
    sessionId: "session",
    circuitId: "circuit-1",
    productionDate: DAY,
    vessels: [vesselInput()],
    ...overrides,
  };
}
