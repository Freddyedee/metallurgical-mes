/**
 * Caso de uso PrepareHoldup: precarga sin guardar (CU-025, pasos 1 y 2).
 *
 * Trazabilidad: RF-025.01, .03, .04, .08; D4-1, D4-3; CA-01, CA-03, CA-06.
 */
import type {
  HoldupGradeInput,
  PrepareHoldupInput,
  PreparedHoldup,
  ValuableElement,
} from "@/modules/balance/application/dto/holdup/holdup-dto";
import { selectHoldupVessels } from "@/modules/balance/domain/holdup/holdup-certificate";
import type { BalanceStatusQueryService } from "@/modules/balance/ports/inbound/balance-status-query-service";
import type { Clock } from "@/modules/balance/ports/outbound/clock";
import type { HoldupCertificateRepository } from "@/modules/balance/ports/outbound/holdup/holdup-certificate-repository";
import type { OperationalConfigReader } from "@/modules/configuration/ports/inbound/operational-config-reader";
import type { AuthorizationService } from "@/modules/identity/ports/inbound/authorization-service";
import type { MasterDataQueryService } from "@/modules/master-data/ports/inbound/master-data-query-service";
import type {
  ConcentrateProductionLotDto,
  OperationsQueryService,
  ThickenerClosingReadingDto,
} from "@/modules/operations/ports/inbound/operations-query-service";
import { sum, toDecimalString, weightedAverage } from "@/shared/decimal/decimal";

import { assertDayFinished, isSealed, loadHoldupContext, loadValuableElements } from "./holdup-context";

const READING_SCALE = 4;
const GRADE_SCALE = 6;

export interface PrepareHoldupDependencies {
  readonly authorizationService: AuthorizationService;
  readonly masterData: MasterDataQueryService;
  readonly operationalConfig: OperationalConfigReader;
  readonly operations: OperationsQueryService;
  readonly balanceStatus: BalanceStatusQueryService;
  readonly repository: HoldupCertificateRepository;
  readonly clock: Clock;
}

/** Cu: lectura de cierre; en su defecto, lotes del día ponderados por TMS. */
function suggestGrade(
  element: ValuableElement,
  reading: ThickenerClosingReadingDto | undefined,
  lots: ReadonlyArray<ConcentrateProductionLotDto>,
): HoldupGradeInput | null {
  const { elementSymbol, unit } = element;
  if (elementSymbol === "Cu" && reading !== undefined) {
    const grade = toDecimalString(reading.gradeCuPct, GRADE_SCALE);
    return { elementSymbol, grade, source: reading.gradeSource };
  }
  const matching = lots.filter((lot) => lot.primaryElementSymbol === elementSymbol);
  // La ley de los lotes viene en %; no se convierte a g/t.
  if (unit !== "%" || matching.length === 0 || sum(matching.map((lot) => lot.officialTms)) === "0") {
    return null;
  }
  const grade = weightedAverage(
    matching.map((lot) => ({ weight: lot.officialTms, value: lot.gradePct })),
    GRADE_SCALE,
  );
  return { elementSymbol, grade, source: "ESTIMADA" };
}

export class PrepareHoldup {
  constructor(private readonly deps: PrepareHoldupDependencies) {}

  async execute(input: PrepareHoldupInput): Promise<PreparedHoldup> {
    await this.deps.authorizationService.authorize({
      sessionId: input.sessionId,
      permission: "balance.holdup.certify",
      targetId: input.circuitId,
    });
    const context = await loadHoldupContext(this.deps, input.circuitId, input.productionDate);
    assertDayFinished(context, this.deps.clock.now());
    const { circuit, vessels } = context.topology;

    const [existing, sealed, summary, dayLots, allShiftsClosed, elements] = await Promise.all([
      this.deps.repository.findByCircuitAndDate(circuit.id, input.productionDate),
      isSealed(this.deps.balanceStatus, input.productionDate, circuit.code),
      this.deps.operations.getPeriodOperationalSummary(context.range, circuit.code),
      this.deps.operations.getProductionLotsByPeriod(context.range),
      this.deps.operations.areAllShiftsClosed(context.range),
      loadValuableElements(this.deps.masterData),
    ]);
    const lots = dayLots.filter((lot) => lot.circuitCode === circuit.code);
    const applicable = new Set(
      selectHoldupVessels(
        vessels.map((vessel) => ({ ...vessel, vesselId: vessel.id, vesselCode: vessel.code, geometry: vessel })),
      ).map((vessel) => vessel.vesselId),
    );

    return {
      circuitId: circuit.id,
      circuitCode: circuit.code,
      productionDate: input.productionDate,
      cutAt: context.range.end,
      existingCertificateId: existing?.id ?? null,
      isSealed: sealed,
      allShiftsClosed,
      elements,
      vessels: vessels
        .filter((vessel) => applicable.has(vessel.id))
        .map((vessel) => {
          const reading = summary?.thickenerClosingReadings.find((item) => item.vesselCode === vessel.code);
          const { diameterM, cylinderHeightM, coneHeightM, maxBedHeightM } = vessel;
          return {
            vesselId: vessel.id,
            vesselCode: vessel.code,
            status: vessel.status,
            geometry: { diameterM, cylinderHeightM, coneHeightM, maxBedHeightM },
            reading:
              reading === undefined
                ? null
                : {
                    bedHeightM: toDecimalString(reading.bedHeightM, READING_SCALE),
                    pulpDensityGPerCm3: toDecimalString(reading.pulpDensityGPerCm3, READING_SCALE),
                    solidsPct: toDecimalString(reading.underflowSolidsPct, READING_SCALE),
                  },
            suggestedGrades: elements.flatMap((element) => suggestGrade(element, reading, lots) ?? []),
          };
        }),
    };
  }
}
