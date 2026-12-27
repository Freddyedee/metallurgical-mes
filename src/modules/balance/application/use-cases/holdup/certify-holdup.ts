/**
 * Caso de uso CertifyHoldup (CU-025, pasos 5 a 7).
 *
 * Trazabilidad: RF-025.12, .16 a .18; RQ-02, RQ-03; B-03; CA-02, CA-09, CA-12 a CA-14.
 */
import type { AuditWriter } from "@/modules/audit/ports/inbound/audit-writer";
import type { CertifyHoldupInput } from "@/modules/balance/application/dto/holdup/holdup-dto";
import { BalanceApplicationError } from "@/modules/balance/application/errors/balance-application-error";
import type { BalanceStatusQueryService } from "@/modules/balance/ports/inbound/balance-status-query-service";
import type { Clock } from "@/modules/balance/ports/outbound/clock";
import {
  HoldupPersistenceError,
  type HoldupCertificateRecord,
  type HoldupCertificateRepository,
  type NewHoldupCertificate,
} from "@/modules/balance/ports/outbound/holdup/holdup-certificate-repository";
import type { TransactionRunner } from "@/modules/balance/ports/outbound/transaction-runner";
import type { OperationalConfigReader } from "@/modules/configuration/ports/inbound/operational-config-reader";
import type {
  AuthorizationService,
  VerifiedActor,
} from "@/modules/identity/ports/inbound/authorization-service";
import type { MasterDataQueryService } from "@/modules/master-data/ports/inbound/master-data-query-service";

import { auditSnapshot, calculateVesselRecords } from "./holdup-calculation";
import { assertDayFinished, assertNotSealed, loadHoldupContext, loadValuableElements } from "./holdup-context";

const SEQUENCE_ATTEMPTS = 3;
const MAX_SEQUENCE = 99;

export interface CertifyHoldupDependencies {
  readonly authorizationService: AuthorizationService;
  readonly masterData: MasterDataQueryService;
  readonly operationalConfig: OperationalConfigReader;
  readonly balanceStatus: BalanceStatusQueryService;
  readonly repository: HoldupCertificateRepository;
  readonly auditWriter: AuditWriter;
  readonly transactionRunner: TransactionRunner;
  readonly clock: Clock;
}

type Draft = Omit<NewHoldupCertificate, "code" | "sequence">;

export class CertifyHoldup {
  constructor(private readonly deps: CertifyHoldupDependencies) {}

  async execute(input: CertifyHoldupInput): Promise<HoldupCertificateRecord> {
    const actor = await this.deps.authorizationService.authorize({
      sessionId: input.sessionId,
      permission: "balance.holdup.certify",
      targetId: input.circuitId,
    });
    const context = await loadHoldupContext(this.deps, input.circuitId, input.productionDate);
    const now = this.deps.clock.now();
    assertDayFinished(context, now);
    const { circuit, vessels } = context.topology;
    await assertNotSealed(this.deps.balanceStatus, input.productionDate, circuit.code);
    if (await this.deps.repository.findByCircuitAndDate(circuit.id, input.productionDate)) {
      throw new BalanceApplicationError("CONFLICT", "El corte del circuito ya está certificado");
    }

    const elements = await loadValuableElements(this.deps.masterData);
    const records = calculateVesselRecords(
      vessels.map((vessel) => ({
        vesselId: vessel.id,
        vesselCode: vessel.code,
        stream: vessel.stream,
        status: vessel.status,
        includeInDeltaI: vessel.includeInDeltaI,
        geometry: vessel,
      })),
      input.vessels,
      elements,
    );
    return this.persist(actor, {
      productionDate: input.productionDate,
      circuitId: circuit.id,
      circuitCode: circuit.code,
      cutAt: context.range.end,
      parametersRevision: context.parametersRevision,
      certifiedByUserId: actor.actorId,
      certifiedAt: now,
      vessels: records.map((record) => ({ ...record, geometry: pickGeometry(record.geometry) })),
    });
  }

  /** Una violación de unicidad anula la transacción en PostgreSQL: se reintenta completa. */
  private async persist(actor: VerifiedActor, draft: Draft): Promise<HoldupCertificateRecord> {
    for (let attempt = 1; ; attempt += 1) {
      try {
        return await this.deps.transactionRunner.runInTransaction(() => this.createAndAudit(actor, draft));
      } catch (error) {
        const retry = error instanceof HoldupPersistenceError && error.reason === "SEQUENCE_TAKEN";
        if (!retry || attempt >= SEQUENCE_ATTEMPTS) {
          throw error;
        }
      }
    }
  }

  private async createAndAudit(actor: VerifiedActor, draft: Draft): Promise<HoldupCertificateRecord> {
    const sequence = await this.deps.repository.nextSequence(draft.productionDate);
    if (sequence > MAX_SEQUENCE) {
      throw new BalanceApplicationError("BUSINESS_RULE_VIOLATION", "Se agotó la secuencia del día");
    }
    const date = draft.productionDate.replaceAll("-", "");
    const code = `CUB-ESP-${date}-${String(sequence).padStart(2, "0")}`;
    const created = await this.deps.repository.create({ ...draft, code, sequence });
    await this.deps.auditWriter.write({
      occurredAt: draft.certifiedAt,
      actorId: actor.actorId,
      actorRole: actor.actorRole,
      category: "OPERATIONAL_AND_METALLURGICAL",
      module: "balance",
      action: "HOLDUP_CERTIFIED",
      targetId: created.id,
      newValue: auditSnapshot(created),
    });
    return created;
  }
}

/** Copia solo las dimensiones: el equipo de datos maestros trae más campos. */
function pickGeometry(geometry: NewHoldupCertificate["vessels"][number]["geometry"]) {
  const { diameterM, cylinderHeightM, coneHeightM, maxBedHeightM } = geometry;
  return { diameterM, cylinderHeightM, coneHeightM, maxBedHeightM };
}
