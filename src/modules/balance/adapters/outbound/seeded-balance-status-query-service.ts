/**
 * Adaptador seeded (solo dev/test — D-07) de `BalanceStatusQueryService` (S3).
 *
 * Estado inicial del escenario: balance no certificado (`false`).
 * Acepta opción explícita `certified` o variable de entorno
 * `MES_SEEDED_BALANCE_CERTIFIED=true` para ejercitar las dos ramas de RF-032.
 */
import {
  BalanceStatusQueryError,
  type BalanceStatusQueryService,
} from "@/modules/balance/ports/inbound/balance-status-query-service";
import { MES_DEMO_SCENARIO } from "@/shared/demo-scenario/mes-demo-scenario";

export interface SeededBalanceStatusQueryServiceOptions {
  readonly certified?: boolean;
}

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function assertValidProductionDate(productionDate: string): void {
  const match = ISO_DATE_PATTERN.exec(productionDate);
  if (!match) {
    throw new BalanceStatusQueryError(
      "VALIDATION_ERROR",
      `Formato de fecha de producción inválido: "${productionDate}". Se esperaba YYYY-MM-DD.`,
      { productionDate: "Formato requerido: YYYY-MM-DD." },
    );
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() + 1 !== month ||
    probe.getUTCDate() !== day
  ) {
    throw new BalanceStatusQueryError(
      "VALIDATION_ERROR",
      `Fecha de producción inexistente en el calendario: "${productionDate}".`,
      { productionDate: "Fecha de calendario inválida." },
    );
  }
}

export class SeededBalanceStatusQueryService implements BalanceStatusQueryService {
  constructor(private readonly options?: SeededBalanceStatusQueryServiceOptions) {}

  async isPeriodBalanceCertified(productionDate: string, circuitId: string): Promise<boolean> {
    assertValidProductionDate(productionDate);

    const matchesCircuit =
      circuitId === MES_DEMO_SCENARIO.circuit.id || circuitId === MES_DEMO_SCENARIO.circuit.code;
    if (productionDate !== MES_DEMO_SCENARIO.productionDate || !matchesCircuit) {
      return false;
    }

    if (this.options?.certified !== undefined) {
      return this.options.certified;
    }

    return process.env.MES_SEEDED_BALANCE_CERTIFIED === "true";
  }
}
