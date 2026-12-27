/**
 * Caso de uso UpdateHoldup: edición auditada con la geometría congelada.
 *
 * Trazabilidad: RF-025.14 a .17; B-01; I-02; I-10; CA-10 a CA-13.
 */
import type { AuditWriter } from "@/modules/audit/ports/inbound/audit-writer";
import type { UpdateHoldupInput } from "@/modules/balance/application/dto/holdup/holdup-dto";
import { BalanceApplicationError } from "@/modules/balance/application/errors/balance-application-error";
import type { BalanceStatusQueryService } from "@/modules/balance/ports/inbound/balance-status-query-service";
import type { Clock } from "@/modules/balance/ports/outbound/clock";
import type {
  HoldupCertificateRecord,
  HoldupCertificateRepository,
} from "@/modules/balance/ports/outbound/holdup/holdup-certificate-repository";
import type { TransactionRunner } from "@/modules/balance/ports/outbound/transaction-runner";
import type { AuthorizationService } from "@/modules/identity/ports/inbound/authorization-service";
import type { MasterDataQueryService } from "@/modules/master-data/ports/inbound/master-data-query-service";

import { auditSnapshot, calculateVesselRecords } from "./holdup-calculation";
import { assertNotSealed, loadValuableElements } from "./holdup-context";

export interface UpdateHoldupDependencies {
  readonly authorizationService: AuthorizationService;
  readonly masterData: MasterDataQueryService;
  readonly balanceStatus: BalanceStatusQueryService;
  readonly repository: HoldupCertificateRepository;
  readonly auditWriter: AuditWriter;
  readonly transactionRunner: TransactionRunner;
  readonly clock: Clock;
}

export class UpdateHoldup {
  constructor(private readonly deps: UpdateHoldupDependencies) {}

  async execute(input: UpdateHoldupInput): Promise<HoldupCertificateRecord> {
    const actor = await this.deps.authorizationService.authorize({
      sessionId: input.sessionId,
      permission: "balance.holdup.certify",
      targetId: input.certificateId,
    });
    const reason = typeof input.reason === "string" ? input.reason.trim() : "";
    if (reason.length === 0) {
      throw new BalanceApplicationError("VALIDATION_ERROR", "El motivo es obligatorio", {
        reason: "Indique por qué se corrige el certificado",
      });
    }
    const current = await this.deps.repository.findById(input.certificateId);
    if (current === null) {
      throw new BalanceApplicationError("NOT_FOUND", "El certificado no existe");
    }
    if (current.revision !== input.expectedRevision) {
      throw new BalanceApplicationError("CONFLICT", "El certificado cambió; revise la versión actual");
    }
    await assertNotSealed(this.deps.balanceStatus, current.productionDate, current.circuitCode);

    const records = calculateVesselRecords(
      current.vessels.map((vessel) => ({ ...vessel, stream: "CONCENTRADO" as const })),
      input.vessels,
      await loadValuableElements(this.deps.masterData),
      current.vessels,
    );
    const updatedAt = this.deps.clock.now();

    return this.deps.transactionRunner.runInTransaction(async () => {
      const updated = await this.deps.repository.update({
        id: current.id,
        expectedRevision: input.expectedRevision,
        updatedByUserId: actor.actorId,
        updatedAt,
        vessels: records,
      });
      await this.deps.auditWriter.write({
        occurredAt: updatedAt,
        actorId: actor.actorId,
        actorRole: actor.actorRole,
        category: "OPERATIONAL_AND_METALLURGICAL",
        module: "balance",
        action: "HOLDUP_UPDATED",
        targetId: current.id,
        previousValue: auditSnapshot(current),
        newValue: auditSnapshot(updated),
        reason,
      });
      return updated;
    });
  }
}
