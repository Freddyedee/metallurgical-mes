/**
 * Caso de uso PreviewHoldup: calcula sin guardar ni auditar (CU-025, paso 4).
 */
import type { CertifyHoldupInput, HoldupPreview } from "@/modules/balance/application/dto/holdup/holdup-dto";
import { calculateInventoryVariation } from "@/modules/balance/domain/holdup/inventory-variation";
import type { AuthorizationService } from "@/modules/identity/ports/inbound/authorization-service";
import { sum, toDecimalString } from "@/shared/decimal/decimal";

import { draftHoldup, type HoldupDraftDependencies } from "./holdup-draft";
import { loadOpening, toInventory } from "./holdup-inventory";

export interface PreviewHoldupDependencies extends HoldupDraftDependencies {
  readonly authorizationService: AuthorizationService;
}

export class PreviewHoldup {
  constructor(private readonly deps: PreviewHoldupDependencies) {}

  async execute(input: CertifyHoldupInput): Promise<HoldupPreview> {
    await this.deps.authorizationService.authorize({
      sessionId: input.sessionId,
      permission: "balance.holdup.certify",
      targetId: input.circuitId,
    });
    const { context, records } = await draftHoldup(this.deps, input);
    const closing = toInventory(records);
    const opening = await loadOpening(this.deps.repository, context.topology.circuit.id, input.productionDate);

    return {
      vessels: records,
      totalDryMassTms: toDecimalString(sum(records.map((record) => record.dryMassTms)), 4),
      metalsByVessel: closing.map(({ vesselId, metals }) => ({ vesselId, metals })),
      variation: calculateInventoryVariation(closing, opening),
    };
  }
}
