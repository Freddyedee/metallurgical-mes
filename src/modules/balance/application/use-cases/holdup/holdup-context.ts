/**
 * Datos y comprobaciones comunes: circuito, corte, elementos y bloqueo por balance sellado.
 *
 * Trazabilidad: RF-025.02, .15; I-01, I-13; D4-2, D4-4, D5-3.
 * A operación y a balance se les pide por el identificador interno del circuito (B-06).
 */
import type { ValuableElement } from "@/modules/balance/application/dto/holdup/holdup-dto";
import { BalanceApplicationError } from "@/modules/balance/application/errors/balance-application-error";
import {
  isProductionDate,
  productionDayRange,
  shiftProductionDate,
} from "@/modules/balance/domain/holdup/production-day";
import type { BalanceStatusQueryService } from "@/modules/balance/ports/inbound/balance-status-query-service";
import type { OperationalConfigReader } from "@/modules/configuration/ports/inbound/operational-config-reader";
import type {
  CircuitTopologyDto,
  MasterDataQueryService,
} from "@/modules/master-data/ports/inbound/master-data-query-service";

export interface HoldupContext {
  readonly topology: CircuitTopologyDto;
  readonly range: { readonly start: Date; readonly end: Date };
  readonly parametersRevision: number;
}

export function requireProductionDate(value: string, field = "productionDate"): void {
  if (!isProductionDate(value)) {
    throw new BalanceApplicationError("VALIDATION_ERROR", "Fecha inválida", {
      [field]: "Formato requerido: YYYY-MM-DD",
    });
  }
}

export async function loadHoldupContext(
  deps: { masterData: MasterDataQueryService; operationalConfig: OperationalConfigReader },
  circuitId: string,
  productionDate: string,
): Promise<HoldupContext> {
  requireProductionDate(productionDate);
  const topology = await deps.masterData.getCircuitTopology(circuitId);
  if (topology === null) {
    throw new BalanceApplicationError("NOT_FOUND", "El circuito no existe");
  }
  if (topology.circuit.status !== "ACTIVO") {
    throw new BalanceApplicationError("BUSINESS_RULE_VIOLATION", "Solo se cubican circuitos activos");
  }

  // Los parámetros vigentes son los del instante de corte, que a su vez depende de ellos.
  const afterCut = new Date(`${shiftProductionDate(productionDate, 2)}T00:00:00.000Z`);
  const provisional = await deps.operationalConfig.getOperationalParameters(afterCut);
  const provisionalRange = productionDayRange(
    productionDate,
    provisional.dailyCutTime,
    provisional.plantTimeZone,
  );
  const parameters = await deps.operationalConfig.getOperationalParameters(provisionalRange.end);
  const range = productionDayRange(productionDate, parameters.dailyCutTime, parameters.plantTimeZone);
  return { topology, range, parametersRevision: parameters.revision };
}

export function assertDayFinished(context: HoldupContext, now: Date): void {
  if (now.getTime() < context.range.end.getTime()) {
    throw new BalanceApplicationError("BUSINESS_RULE_VIOLATION", "El día de producción no ha finalizado");
  }
}

/** B-01 y D4-2: un balance sellado del día, o del siguiente que lo usa como apertura, bloquea. */
export async function isSealed(
  balanceStatus: BalanceStatusQueryService,
  productionDate: string,
  circuitId: string,
): Promise<boolean> {
  const days = [productionDate, shiftProductionDate(productionDate, 1)];
  const certified = await Promise.all(
    days.map((day) => balanceStatus.isPeriodBalanceCertified(day, circuitId)),
  );
  return certified.some(Boolean);
}

export async function assertNotSealed(
  balanceStatus: BalanceStatusQueryService,
  productionDate: string,
  circuitId: string,
): Promise<void> {
  if (await isSealed(balanceStatus, productionDate, circuitId)) {
    throw new BalanceApplicationError(
      "BUSINESS_RULE_VIOLATION",
      "El balance del día o del día siguiente ya está certificado",
    );
  }
}

export async function loadValuableElements(
  masterData: MasterDataQueryService,
): Promise<ReadonlyArray<ValuableElement>> {
  const elements = await masterData.getActiveElements();
  return elements.flatMap((element) =>
    element.classification === "METAL_VALIOSO" && element.baseUnit !== "ppm"
      ? [
          {
            elementSymbol: element.symbol,
            unit: element.baseUnit,
            minGrade: element.minRange,
            maxGrade: element.maxRange,
          },
        ]
      : [],
  );
}
