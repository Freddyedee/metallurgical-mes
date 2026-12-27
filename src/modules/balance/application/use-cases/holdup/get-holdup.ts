/**
 * Caso de uso GetHoldup: certificado con metal fino y ΔI derivados.
 *
 * Trazabilidad: RF-025.10, .11; I-04, I-05; CA-07, CA-08, CA-12.
 */
import type { GetHoldupInput, HoldupDetail } from "@/modules/balance/application/dto/holdup/holdup-dto";
import { BalanceApplicationError } from "@/modules/balance/application/errors/balance-application-error";
import { calculateInventoryVariation } from "@/modules/balance/domain/holdup/inventory-variation";
import type { BalanceStatusQueryService } from "@/modules/balance/ports/inbound/balance-status-query-service";
import type { HoldupCertificateRepository } from "@/modules/balance/ports/outbound/holdup/holdup-certificate-repository";
import type { AuthorizationService } from "@/modules/identity/ports/inbound/authorization-service";
import type { MasterDataQueryService } from "@/modules/master-data/ports/inbound/master-data-query-service";

import { isSealed, loadValuableElements } from "./holdup-context";
import { loadOpening, toInventory } from "./holdup-inventory";

export interface GetHoldupDependencies {
  readonly authorizationService: AuthorizationService;
  readonly balanceStatus: BalanceStatusQueryService;
  readonly masterData: MasterDataQueryService;
  readonly repository: HoldupCertificateRepository;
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
    const closing = toInventory(certificate.vessels);
    const opening = await loadOpening(this.deps.repository, certificate.circuitId, certificate.productionDate);

    return {
      certificate,
      metalsByVessel: closing.map(({ vesselId, metals }) => ({ vesselId, metals })),
      variation: calculateInventoryVariation(closing, opening),
      isSealed: await isSealed(this.deps.balanceStatus, certificate.productionDate, certificate.circuitCode),
      elements: await loadValuableElements(this.deps.masterData),
    };
  }
}
