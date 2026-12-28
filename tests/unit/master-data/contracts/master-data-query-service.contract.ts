/**
 * Suite contractual reutilizable para `MasterDataQueryService` (M 0.2 / RF-003–RF-005).
 */
import { describe, expect, it } from "vitest";
import type { MasterDataQueryService } from "@/modules/master-data/ports/inbound/master-data-query-service";
import { isDecimalString } from "@/shared/decimal/decimal";

export interface MasterDataQueryServiceContractHarness {
  readonly service: MasterDataQueryService;
  readonly sampleVehicleId: string;
  readonly sampleMineralTypeId: string;
  readonly inactiveMineCode?: string;
}

export function runMasterDataQueryServiceContractSuite(
  adapterName: string,
  createHarness: () =>
    | Promise<MasterDataQueryServiceContractHarness>
    | MasterDataQueryServiceContractHarness,
): void {
  describe(`Contrato MasterDataQueryService (${adapterName})`, () => {
    it("retorna minas, choferes y vehículos activos con cantidades en DecimalString", async () => {
      const { service, sampleVehicleId, inactiveMineCode } = await createHarness();

      const mines = await service.getActiveMines();
      expect(mines.length).toBeGreaterThanOrEqual(2);
      expect(mines.every((m) => m.status === "ACTIVO")).toBe(true);
      if (inactiveMineCode) {
        expect(mines.some((m) => m.code === inactiveMineCode)).toBe(false);
      }

      const mine = mines.find((m) => m.code === "MINA-01") ?? mines[0]!;
      const drivers = await service.getActiveDriversByMine(mine.id);
      expect(drivers.length).toBeGreaterThanOrEqual(1);
      expect(drivers.every((d) => d.mineId === mine.id && d.status === "ACTIVO")).toBe(true);

      const vehicle = await service.getVehicleWithHistory(sampleVehicleId);
      expect(vehicle).not.toBeNull();
      expect(vehicle?.plate).toBe("AA100AA");
      expect(vehicle?.mineCode).toBe("MINA-01");
      expect(vehicle?.status).toBe("ACTIVO");
      expect(isDecimalString(vehicle?.maxLegalCapacityT)).toBe(true);
      expect(isDecimalString(vehicle?.referenceTareT)).toBe(true);
      expect(vehicle?.maxLegalCapacityT).toMatch(/^\d+\.\d{2}$/);
      expect(vehicle?.referenceTareT).toMatch(/^\d+\.\d{2}$/);

      // Identificador no existente / no UUID retorna lista vacía sin lanzar error.
      expect(await service.getActiveDriversByMine("non-existent-id")).toEqual([]);
      expect(await service.getVehicleWithHistory("non-existent-id")).toBeNull();
    });

    it("retorna elementos químicos, tipos de mineral y reactivos con unidades D-04 y DecimalString", async () => {
      const { service, sampleMineralTypeId } = await createHarness();

      const elements = await service.getActiveElements();
      expect(elements.length).toBeGreaterThanOrEqual(5);
      const cu = elements.find((el) => el.symbol === "Cu");
      expect(cu).toBeDefined();
      expect(cu?.baseUnit).toBe("%");
      expect(isDecimalString(cu?.minRange)).toBe(true);
      expect(isDecimalString(cu?.maxRange)).toBe(true);

      const mineralType = await service.getMineralType(sampleMineralTypeId);
      expect(mineralType).not.toBeNull();
      expect(mineralType?.code).toBe("MIN-SULF-01");
      expect(mineralType?.processRoute).toBe("FLOTACION");
      expect(
        mineralType?.trackedElements.some((el) => el.symbol === "Cu" && el.baseUnit === "%"),
      ).toBe(true);

      const reagents = await service.getActiveReagents();
      expect(reagents.length).toBeGreaterThanOrEqual(4);
      for (const reagent of reagents) {
        expect(reagent.status).toBe("ACTIVO");
        expect(["g/t", "kg/h", "L/min"]).toContain(reagent.baseUnit);
        expect(isDecimalString(reagent.maxPhysicalLimit)).toBe(true);
      }

      expect(await service.getMineralType("non-existent-id")).toBeNull();
    });

    it("retorna stockpiles, espesadores, almacenes y topología de circuitos del Anexo A", async () => {
      const { service } = await createHarness();

      const stockpiles = await service.getActiveStockpiles();
      expect(stockpiles.some((sp) => sp.code === "SP-FLOT-01")).toBe(true);
      expect(stockpiles.some((sp) => sp.code === "SP-FLOT-02")).toBe(true);
      for (const sp of stockpiles) {
        expect(isDecimalString(sp.maxCapacityTms)).toBe(true);
      }

      const vessels = await service.getActiveProcessVessels();
      const espConc = vessels.find((v) => v.code === "ESP-CONC-01");
      const espRel = vessels.find((v) => v.code === "ESP-REL-01");
      expect(espConc?.includeInDeltaI).toBe(true);
      expect(espRel?.includeInDeltaI).toBe(false);
      expect(isDecimalString(espConc?.diameterM)).toBe(true);
      expect(isDecimalString(espConc?.maxTorquePct)).toBe(true);

      const warehouses = await service.getActiveWarehouses();
      const wh = warehouses.find((w) => w.code === "ALM-CON-CU-01");
      expect(wh).toBeDefined();
      expect(wh?.primaryElementSymbol).toBe("Cu");
      expect(isDecimalString(wh?.maxCapacityTms)).toBe(true);

      const circuits = await service.getActiveCircuits();
      const allCircuits = await service.getCircuits();
      expect(circuits.every((c) => c.status === "ACTIVO")).toBe(true);
      expect(allCircuits.map((c) => c.id)).toEqual(expect.arrayContaining(circuits.map((c) => c.id)));
      const cir1 = circuits.find((c) => c.code === "CIR-FLOT-01");
      expect(cir1).toBeDefined();
      expect(cir1?.balanceModel).toBe("2_PRODUCTOS");

      const topology = await service.getCircuitTopology(cir1!.id);
      expect(topology).not.toBeNull();
      expect(topology?.circuit.code).toBe("CIR-FLOT-01");
      expect(topology?.vessels.some((v) => v.code === "ESP-CONC-01")).toBe(true);
      expect(topology?.vessels.some((v) => v.code === "ESP-REL-01")).toBe(true);
      expect(topology?.reagents.length).toBeGreaterThanOrEqual(1);

      expect(await service.getCircuitTopology("non-existent-id")).toBeNull();
    });
  });
}
