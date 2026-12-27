/**
 * Comprobaciones y cálculo comunes a la vista previa y a la certificación, para que
 * lo que se muestra y lo que se guarda no puedan diferir (CU-025, pasos 4 y 6).
 */
import type { CertifyHoldupInput } from "@/modules/balance/application/dto/holdup/holdup-dto";
import { BalanceApplicationError } from "@/modules/balance/application/errors/balance-application-error";
import type { BalanceStatusQueryService } from "@/modules/balance/ports/inbound/balance-status-query-service";
import type { Clock } from "@/modules/balance/ports/outbound/clock";
import type { HoldupCertificateRepository } from "@/modules/balance/ports/outbound/holdup/holdup-certificate-repository";
import type { OperationalConfigReader } from "@/modules/configuration/ports/inbound/operational-config-reader";
import type { MasterDataQueryService } from "@/modules/master-data/ports/inbound/master-data-query-service";

import { calculateVesselRecords } from "./holdup-calculation";
import { assertDayFinished, assertNotSealed, loadHoldupContext, loadValuableElements } from "./holdup-context";

export interface HoldupDraftDependencies {
  readonly masterData: MasterDataQueryService;
  readonly operationalConfig: OperationalConfigReader;
  readonly balanceStatus: BalanceStatusQueryService;
  readonly repository: HoldupCertificateRepository;
  readonly clock: Clock;
}

export async function draftHoldup(deps: HoldupDraftDependencies, input: CertifyHoldupInput) {
  const context = await loadHoldupContext(deps, input.circuitId, input.productionDate);
  const now = deps.clock.now();
  assertDayFinished(context, now);
  const { circuit, vessels } = context.topology;
  await assertNotSealed(deps.balanceStatus, input.productionDate, circuit.code);
  if (await deps.repository.findByCircuitAndDate(circuit.id, input.productionDate)) {
    throw new BalanceApplicationError("CONFLICT", "El corte del circuito ya está certificado");
  }

  const records = calculateVesselRecords(
    vessels.map((vessel) => ({
      vesselId: vessel.id,
      vesselCode: vessel.code,
      stream: vessel.stream,
      status: vessel.status,
      includeInDeltaI: vessel.includeInDeltaI,
      // Solo las dimensiones: el equipo de datos maestros trae más campos.
      geometry: {
        diameterM: vessel.diameterM,
        cylinderHeightM: vessel.cylinderHeightM,
        coneHeightM: vessel.coneHeightM,
        maxBedHeightM: vessel.maxBedHeightM,
      },
    })),
    input.vessels,
    await loadValuableElements(deps.masterData),
  );
  return { context, now, records };
}
