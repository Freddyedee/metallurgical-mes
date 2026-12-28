/** Inventario por espesador, con el metal fino derivado de masa y ley (RF-025.10). */
import { calculateFineMetal } from "@/modules/balance/domain/holdup/fine-metal";
import type { VesselInventory } from "@/modules/balance/domain/holdup/inventory-variation";
import { shiftProductionDate } from "@/modules/balance/domain/holdup/production-day";
import type {
  HoldupCertificateRepository,
  HoldupVesselRecord,
} from "@/modules/balance/ports/outbound/holdup/holdup-certificate-repository";

export function toInventory(vessels: ReadonlyArray<HoldupVesselRecord>): VesselInventory[] {
  return vessels.map(({ vesselId, vesselCode, dryMassTms, grades }) => ({
    vesselId,
    vesselCode,
    dryMassTms,
    metals: grades.map(({ elementSymbol, grade, unit }) => ({
      elementSymbol,
      ...calculateFineMetal({ dryMassTms, grade, unit }),
    })),
  }));
}

/** Inventario de apertura: el certificado del día inmediatamente anterior, si existe (I-04). */
export async function loadOpening(
  repository: HoldupCertificateRepository,
  circuitId: string,
  productionDate: string,
): Promise<VesselInventory[] | null> {
  const previous = await repository.findByCircuitAndDate(circuitId, shiftProductionDate(productionDate, -1));
  return previous === null ? null : toInventory(previous.vessels);
}
