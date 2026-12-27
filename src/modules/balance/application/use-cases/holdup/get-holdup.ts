/**
 * Caso de uso GetHoldup: certificado con metal fino y ΔI derivados.
 *
 * Trazabilidad: RF-025.10, .11; I-04, I-05; CA-07, CA-08, CA-12.
 */
import type { GetHoldupInput, HoldupDetail } from "@/modules/balance/application/dto/holdup/holdup-dto";
import { BalanceApplicationError } from "@/modules/balance/application/errors/balance-application-error";
import { calculateFineMetal } from "@/modules/balance/domain/holdup/fine-metal";
import {
  calculateInventoryVariation,
  type VesselInventory,
} from "@/modules/balance/domain/holdup/inventory-variation";
import { shiftProductionDate } from "@/modules/balance/domain/holdup/production-day";
import type { BalanceStatusQueryService } from "@/modules/balance/ports/inbound/balance-status-query-service";
import type {
  HoldupCertificateRecord,
  HoldupCertificateRepository,
} from "@/modules/balance/ports/outbound/holdup/holdup-certificate-repository";
import type { AuthorizationService } from "@/modules/identity/ports/inbound/authorization-service";

import { isSealed } from "./holdup-context";

export interface GetHoldupDependencies {
  readonly authorizationService: AuthorizationService;
  readonly balanceStatus: BalanceStatusQueryService;
  readonly repository: HoldupCertificateRepository;
}

function toInventory(certificate: HoldupCertificateRecord): VesselInventory[] {
  return certificate.vessels.map(({ vesselId, vesselCode, dryMassTms, grades }) => ({
    vesselId,
    vesselCode,
    dryMassTms,
    metals: grades.map(({ elementSymbol, grade, unit }) => ({
      elementSymbol,
      ...calculateFineMetal({ dryMassTms, grade, unit }),
    })),
  }));
}

export class GetHoldup {
  constructor(private readonly deps: GetHoldupDependencies) {}

  async execute(input: GetHoldupInput): Promise<HoldupDetail> {
    await this.deps.authorizationService.authorize({
      sessionId: input.sessionId,
      permission: "balance.records.view",
      targetId: input.certificateId,
    });
    const certificate = await this.deps.repository.findById(input.certificateId);
    if (certificate === null) {
      throw new BalanceApplicationError("NOT_FOUND", "El certificado no existe");
    }
    const opening = await this.deps.repository.findByCircuitAndDate(
      certificate.circuitId,
      shiftProductionDate(certificate.productionDate, -1),
    );
    const closing = toInventory(certificate);

    return {
      certificate,
      metalsByVessel: closing.map(({ vesselId, metals }) => ({ vesselId, metals })),
      variation: calculateInventoryVariation(closing, opening === null ? null : toInventory(opening)),
      isSealed: await isSealed(this.deps.balanceStatus, certificate.productionDate, certificate.circuitCode),
    };
  }
}
