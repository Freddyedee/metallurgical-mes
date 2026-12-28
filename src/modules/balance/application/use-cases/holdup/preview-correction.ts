/** Caso de uso PreviewCorrection: antes y después de una corrección, sin guardar. */
import type { CorrectionPreview, PreviewCorrectionInput } from "@/modules/balance/application/dto/holdup/holdup-dto";
import { calculateInventoryVariation } from "@/modules/balance/domain/holdup/inventory-variation";
import type { HoldupVesselRecord } from "@/modules/balance/ports/outbound/holdup/holdup-certificate-repository";
import type { AuthorizationService } from "@/modules/identity/ports/inbound/authorization-service";
import { sum, toDecimalString } from "@/shared/decimal/decimal";

import { hasChanges, recalculateCorrection, type HoldupCorrectionDependencies } from "./holdup-correction";
import { loadOpening, toInventory } from "./holdup-inventory";

export interface PreviewCorrectionDependencies extends HoldupCorrectionDependencies {
  readonly authorizationService: AuthorizationService;
}

export class PreviewCorrection {
  constructor(private readonly deps: PreviewCorrectionDependencies) {}

  async execute(input: PreviewCorrectionInput): Promise<CorrectionPreview> {
    await this.deps.authorizationService.authorize({
      sessionId: input.sessionId,
      permission: "balance.holdup.certify",
      targetId: input.certificateId,
    });
    const { current, records } = await recalculateCorrection(this.deps, input);
    const opening = await loadOpening(this.deps.repository, current.circuitId, current.productionDate);
    const summarize = (vessels: ReadonlyArray<HoldupVesselRecord>) => {
      const inventory = toInventory(vessels);
      return {
        vessels,
        totalDryMassTms: toDecimalString(sum(vessels.map((vessel) => vessel.dryMassTms)), 4),
        metalsByVessel: inventory.map(({ vesselId, metals }) => ({ vesselId, metals })),
        variation: calculateInventoryVariation(inventory, opening),
      };
    };
    return {
      hasChanges: hasChanges(current.vessels, records),
      before: summarize(current.vessels),
      after: summarize(records),
    };
  }
}
