/**
 * Adaptador seeded (solo dev/test — D-07) de `CommercialQueryService` (S4).
 *
 * Estado inicial coherente con el Anexo A: ambos lotes de concentrado nacen en
 * `PENDIENTE_CERTIFICACION`, por lo que `certifiedLotCodes` inicia vacío.
 */
import {
  CommercialQueryError,
  type CertifiedConcentrateAssayDto,
  type CommercialQueryService,
} from "@/modules/commercial/ports/inbound/commercial-query-service";
import { MES_DEMO_SCENARIO } from "@/shared/demo-scenario/mes-demo-scenario";
import {
  assertValidPeriodRange,
  isInstantInPeriodRange,
  type PeriodRange,
} from "@/shared/time/period-range";

export interface SeededCommercialQueryServiceOptions {
  readonly certifiedLotCodes?: ReadonlyArray<string>;
}

function validateRange(range: PeriodRange): void {
  try {
    assertValidPeriodRange(range);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Rango de período inválido.";
    throw new CommercialQueryError("VALIDATION_ERROR", message, { range: message });
  }
}

export class SeededCommercialQueryService implements CommercialQueryService {
  private readonly certifiedLotCodes: ReadonlySet<string>;

  constructor(options?: SeededCommercialQueryServiceOptions) {
    this.certifiedLotCodes = new Set(options?.certifiedLotCodes ?? []);
  }

  async areAllPeriodConcentrateLotsCertified(range: PeriodRange): Promise<boolean> {
    validateRange(range);

    const lotsInRange = MES_DEMO_SCENARIO.concentrateLots.filter((lot) =>
      isInstantInPeriodRange(new Date(lot.recordedAtIso), range),
    );
    if (lotsInRange.length === 0) {
      return true;
    }

    return lotsInRange.every((lot) => this.certifiedLotCodes.has(lot.lotCode));
  }

  async getCertifiedConcentrateAssays(
    range: PeriodRange,
  ): Promise<ReadonlyArray<CertifiedConcentrateAssayDto>> {
    validateRange(range);

    const results = MES_DEMO_SCENARIO.concentrateLots
      .filter(
        (lot) =>
          isInstantInPeriodRange(new Date(lot.recordedAtIso), range) &&
          this.certifiedLotCodes.has(lot.lotCode),
      )
      .map((lot) =>
        Object.freeze({
          lotId: lot.lotId,
          lotCode: lot.lotCode,
          certificateCode: `CERT-PROD-20261220-${lot.lotCode.slice(-3)}`,
          certifiedAt: new Date(lot.recordedAtIso),
          outcome: "LIBERADO_PARA_VENTA" as const,
          officialHumidityPct: lot.provisionalHumidityPct,
          officialTms: lot.tms,
          primaryElementSymbol: MES_DEMO_SCENARIO.circuit.primaryElementSymbol,
          certifiedGradePct: lot.cuGradePct,
        }),
      );

    return Object.freeze(results);
  }
}
