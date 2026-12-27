/**
 * Circuitos disponibles, metales valiosos y último día terminado, para el formulario y los filtros.
 * D5-3: los circuitos en mantenimiento se muestran pero no se pueden usar; los inactivos se omiten.
 */
import type { HoldupFormOptions } from "@/modules/balance/application/dto/holdup/holdup-dto";
import { productionDayRange, shiftProductionDate } from "@/modules/balance/domain/holdup/production-day";
import type { Clock } from "@/modules/balance/ports/outbound/clock";
import type { OperationalConfigReader } from "@/modules/configuration/ports/inbound/operational-config-reader";
import type { AuthorizationService } from "@/modules/identity/ports/inbound/authorization-service";
import type { MasterDataQueryService } from "@/modules/master-data/ports/inbound/master-data-query-service";

import { loadValuableElements } from "./holdup-context";

export interface GetHoldupFormOptionsDependencies {
  readonly authorizationService: AuthorizationService;
  readonly masterData: MasterDataQueryService;
  readonly operationalConfig: OperationalConfigReader;
  readonly clock: Clock;
}

export class GetHoldupFormOptions {
  constructor(private readonly deps: GetHoldupFormOptionsDependencies) {}

  async execute(input: { readonly sessionId: string }): Promise<HoldupFormOptions> {
    await this.deps.authorizationService.authorize({
      sessionId: input.sessionId,
      permission: "balance.records.view",
    });
    const now = this.deps.clock.now();
    const [circuits, elements, parameters] = await Promise.all([
      this.deps.masterData.getCircuits(),
      loadValuableElements(this.deps.masterData),
      this.deps.operationalConfig.getOperationalParameters(now),
    ]);

    let day = now.toISOString().slice(0, 10);
    while (productionDayRange(day, parameters.dailyCutTime, parameters.plantTimeZone).end > now) {
      day = shiftProductionDate(day, -1);
    }

    return {
      elements,
      lastFinishedDate: day,
      circuits: circuits
        .filter((circuit) => circuit.status !== "INACTIVO")
        .map(({ id, code, name, status }) => ({ id, code, name, isAvailable: status === "ACTIVO" })),
    };
  }
}
