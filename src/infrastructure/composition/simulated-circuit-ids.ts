/**
 * Los datos simulados identifican los circuitos por su código; los contratos, por su
 * identificador interno. Esta traducción solo envuelve a los adaptadores simulados y se
 * elimina cuando existan los reales (RF-025, B-06).
 */
import type { BalanceStatusQueryService } from "@/modules/balance/ports/inbound/balance-status-query-service";
import type { MasterDataQueryService } from "@/modules/master-data/ports/inbound/master-data-query-service";
import type { OperationsQueryService } from "@/modules/operations/ports/inbound/operations-query-service";

type Circuits = Pick<MasterDataQueryService, "getCircuits">;

async function simulatedId(masterData: Circuits, circuitId: string): Promise<string> {
  const circuit = (await masterData.getCircuits()).find((item) => item.id === circuitId);
  return circuit?.code ?? circuitId;
}

export function translateOperationsCircuitIds(
  simulated: OperationsQueryService,
  masterData: Circuits,
): OperationsQueryService {
  return {
    areAllShiftsClosed: (range) => simulated.areAllShiftsClosed(range),
    getPeriodOperationalSummary: async (range, circuitId) => {
      const summary = await simulated.getPeriodOperationalSummary(range, await simulatedId(masterData, circuitId));
      return summary === null ? null : { ...summary, circuitId };
    },
    getProductionLotsByPeriod: async (range) => {
      const [lots, circuits] = await Promise.all([
        simulated.getProductionLotsByPeriod(range),
        masterData.getCircuits(),
      ]);
      return lots.map((lot) => ({
        ...lot,
        circuitId: circuits.find((item) => item.code === lot.circuitCode)?.id ?? lot.circuitId,
      }));
    },
    getPendingCertificationLots: () => simulated.getPendingCertificationLots(),
    getWarehouseBalance: (warehouseId) => simulated.getWarehouseBalance(warehouseId),
  };
}

export function translateBalanceStatusCircuitIds(
  simulated: BalanceStatusQueryService,
  masterData: Circuits,
): BalanceStatusQueryService {
  return {
    isPeriodBalanceCertified: async (productionDate, circuitId) =>
      simulated.isPeriodBalanceCertified(productionDate, await simulatedId(masterData, circuitId)),
  };
}
