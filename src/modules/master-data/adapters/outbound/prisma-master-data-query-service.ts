/**
 * Adaptador PostgreSQL/Prisma de `MasterDataQueryService` (M 0.2 / RF-003–RF-005).
 *
 * - Utiliza `getActivePrismaClient(this.prisma)` para participar en transacciones activas.
 * - Convierte todos los `Decimal` de Prisma a `DecimalString` con la escala lógica del esquema (P3).
 * - Mapea enumeraciones Prisma a los literales oficiales de negocio en español (D-04).
 */
import type {
  BalanceModel,
  ChemicalElementUnit,
  PrismaClient,
  ReagentUnit,
} from "@prisma/client";
import { getActivePrismaClient } from "@/infrastructure/database/prisma-transaction-context";
import type {
  BalanceModelDto,
  ChemicalElementDto,
  ChemicalElementUnitDto,
  CircuitTopologyDto,
  ConcentrateWarehouseDto,
  DriverDto,
  MasterDataQueryService,
  MineDto,
  MineralTypeDto,
  ProcessCircuitDto,
  ProcessVesselDto,
  ReagentDto,
  ReagentUnitDto,
  StockpileDto,
  VehicleWithHistoryDto,
} from "@/modules/master-data/ports/inbound/master-data-query-service";
import { toDecimalString } from "@/shared/decimal/decimal";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

function mapChemicalElementUnit(unit: ChemicalElementUnit): ChemicalElementUnitDto {
  switch (unit) {
    case "PERCENT":
      return "%";
    case "G_PER_T":
      return "g/t";
    case "PPM":
      return "ppm";
  }
}

function mapReagentUnit(unit: ReagentUnit): ReagentUnitDto {
  switch (unit) {
    case "G_PER_T":
      return "g/t";
    case "KG_PER_H":
      return "kg/h";
    case "L_PER_MIN":
      return "L/min";
  }
}

function mapBalanceModel(model: BalanceModel): BalanceModelDto {
  switch (model) {
    case "TWO_PRODUCTS":
      return "2_PRODUCTOS";
    case "THREE_PRODUCTS":
      return "3_PRODUCTOS";
  }
}

export class PrismaMasterDataQueryService implements MasterDataQueryService {
  constructor(private readonly prisma: PrismaClient) {}

  async getActiveMines(): Promise<ReadonlyArray<MineDto>> {
    const db = getActivePrismaClient(this.prisma);
    const rows = await db.mine.findMany({
      where: { status: "ACTIVO" },
      orderBy: { code: "asc" },
    });

    return Object.freeze(
      rows.map((row) =>
        Object.freeze({
          id: row.id,
          code: row.code,
          legalName: row.legalName,
          concession: row.concession,
          status: row.status,
        }),
      ),
    );
  }

  async getActiveDriversByMine(mineId: string): Promise<ReadonlyArray<DriverDto>> {
    if (!isUuid(mineId)) {
      return Object.freeze([]);
    }

    const db = getActivePrismaClient(this.prisma);
    const rows = await db.driver.findMany({
      where: { mineId, status: "ACTIVO" },
      orderBy: { documentNumber: "asc" },
    });

    return Object.freeze(
      rows.map((row) =>
        Object.freeze({
          id: row.id,
          documentNumber: row.documentNumber,
          fullName: row.fullName,
          mineId: row.mineId,
          status: row.status,
        }),
      ),
    );
  }

  async getVehicleWithHistory(vehicleId: string): Promise<VehicleWithHistoryDto | null> {
    if (!isUuid(vehicleId)) {
      return null;
    }

    const db = getActivePrismaClient(this.prisma);
    const row = await db.vehicle.findUnique({
      where: { id: vehicleId },
      include: { mine: true },
    });

    if (!row) {
      return null;
    }

    return Object.freeze({
      id: row.id,
      plate: row.plate,
      mineId: row.mineId,
      mineCode: row.mine.code,
      mineLegalName: row.mine.legalName,
      maxLegalCapacityT: toDecimalString(row.maxLegalCapacityT.toFixed(), 2),
      referenceTareT: toDecimalString(row.referenceTareT.toFixed(), 2),
      status: row.status,
      createdAt: new Date(row.createdAt.getTime()),
      updatedAt: new Date(row.updatedAt.getTime()),
    });
  }

  async getActiveElements(): Promise<ReadonlyArray<ChemicalElementDto>> {
    const db = getActivePrismaClient(this.prisma);
    const rows = await db.chemicalElement.findMany({
      where: { status: "ACTIVO" },
      orderBy: { symbol: "asc" },
    });

    return Object.freeze(
      rows.map((row) =>
        Object.freeze({
          id: row.id,
          symbol: row.symbol,
          name: row.name,
          classification: row.classification,
          baseUnit: mapChemicalElementUnit(row.baseUnit),
          minRange: toDecimalString(row.minRange.toFixed(), 6),
          maxRange: toDecimalString(row.maxRange.toFixed(), 6),
          status: row.status,
        }),
      ),
    );
  }

  async getMineralType(id: string): Promise<MineralTypeDto | null> {
    if (!isUuid(id)) {
      return null;
    }

    const db = getActivePrismaClient(this.prisma);
    const row = await db.oreType.findUnique({
      where: { id },
      include: {
        elements: {
          include: { chemicalElement: true },
        },
      },
    });

    if (!row) {
      return null;
    }

    const trackedElements = row.elements
      .map((entry) => entry.chemicalElement)
      .sort((a, b) => a.symbol.localeCompare(b.symbol))
      .map((el) =>
        Object.freeze({
          id: el.id,
          symbol: el.symbol,
          name: el.name,
          classification: el.classification,
          baseUnit: mapChemicalElementUnit(el.baseUnit),
          minRange: toDecimalString(el.minRange.toFixed(), 6),
          maxRange: toDecimalString(el.maxRange.toFixed(), 6),
          status: el.status,
        }),
      );

    return Object.freeze({
      id: row.id,
      code: row.code,
      name: row.name,
      classification: row.classification,
      processRoute: row.processRoute,
      status: row.status,
      trackedElements: Object.freeze(trackedElements),
    });
  }

  async getActiveReagents(): Promise<ReadonlyArray<ReagentDto>> {
    const db = getActivePrismaClient(this.prisma);
    const rows = await db.reagent.findMany({
      where: { status: "ACTIVO" },
      orderBy: { code: "asc" },
    });

    return Object.freeze(
      rows.map((row) =>
        Object.freeze({
          id: row.id,
          code: row.code,
          name: row.name,
          stage: row.stage,
          baseUnit: mapReagentUnit(row.baseUnit),
          maxPhysicalLimit: toDecimalString(row.maxPhysicalLimit.toFixed(), 6),
          status: row.status,
        }),
      ),
    );
  }

  async getActiveStockpiles(): Promise<ReadonlyArray<StockpileDto>> {
    const db = getActivePrismaClient(this.prisma);
    const rows = await db.stockpile.findMany({
      where: { status: "ACTIVO" },
      orderBy: { code: "asc" },
    });

    return Object.freeze(
      rows.map((row) =>
        Object.freeze({
          id: row.id,
          code: row.code,
          zone: row.zone,
          processRoute: row.processRoute,
          maxCapacityTms: toDecimalString(row.maxCapacityTms.toFixed(), 4),
          status: row.status,
        }),
      ),
    );
  }

  async getActiveProcessVessels(): Promise<ReadonlyArray<ProcessVesselDto>> {
    const db = getActivePrismaClient(this.prisma);
    const rows = await db.thickener.findMany({
      where: { status: "ACTIVO" },
      orderBy: { code: "asc" },
    });

    return Object.freeze(
      rows.map((row) =>
        Object.freeze({
          id: row.id,
          code: row.code,
          name: row.name,
          stream: row.stream,
          includeInDeltaI: row.includeInDeltaI,
          diameterM: toDecimalString(row.diameterM.toFixed(), 4),
          cylinderHeightM: toDecimalString(row.cylinderHeightM.toFixed(), 4),
          coneHeightM: toDecimalString(row.coneHeightM.toFixed(), 4),
          maxBedHeightM: toDecimalString(row.maxBedHeightM.toFixed(), 4),
          maxTorquePct: toDecimalString(row.maxTorquePct.toFixed(), 4),
          status: row.status,
        }),
      ),
    );
  }

  async getActiveWarehouses(): Promise<ReadonlyArray<ConcentrateWarehouseDto>> {
    const db = getActivePrismaClient(this.prisma);
    const rows = await db.concentrateWarehouse.findMany({
      where: { status: "ACTIVO" },
      include: { primaryElement: true },
      orderBy: { code: "asc" },
    });

    return Object.freeze(
      rows.map((row) =>
        Object.freeze({
          id: row.id,
          code: row.code,
          warehouseName: row.warehouseName,
          primaryElementId: row.primaryElementId,
          primaryElementSymbol: row.primaryElement.symbol,
          maxCapacityTms: toDecimalString(row.maxCapacityTms.toFixed(), 4),
          status: row.status,
        }),
      ),
    );
  }

  async getActiveCircuits(): Promise<ReadonlyArray<ProcessCircuitDto>> {
    const circuits = await this.getCircuits();
    return Object.freeze(circuits.filter((circuit) => circuit.status === "ACTIVO"));
  }

  async getCircuits(): Promise<ReadonlyArray<ProcessCircuitDto>> {
    const db = getActivePrismaClient(this.prisma);
    const rows = await db.processCircuit.findMany({ orderBy: { code: "asc" } });

    return Object.freeze(
      rows.map((row) =>
        Object.freeze({
          id: row.id,
          code: row.code,
          name: row.name,
          processRoute: row.processRoute,
          balanceModel: mapBalanceModel(row.balanceModel),
          status: row.status,
        }),
      ),
    );
  }

  async getCircuitTopology(circuitId: string): Promise<CircuitTopologyDto | null> {
    if (!isUuid(circuitId)) {
      return null;
    }

    const db = getActivePrismaClient(this.prisma);
    const row = await db.processCircuit.findUnique({
      where: { id: circuitId },
      include: {
        thickeners: { include: { thickener: true } },
        reagents: { include: { reagent: true } },
      },
    });

    if (!row) {
      return null;
    }

    const circuit: ProcessCircuitDto = Object.freeze({
      id: row.id,
      code: row.code,
      name: row.name,
      processRoute: row.processRoute,
      balanceModel: mapBalanceModel(row.balanceModel),
      status: row.status,
    });

    const vessels = row.thickeners
      .map((entry) => entry.thickener)
      .sort((a, b) => a.code.localeCompare(b.code))
      .map((v) =>
        Object.freeze({
          id: v.id,
          code: v.code,
          name: v.name,
          stream: v.stream,
          includeInDeltaI: v.includeInDeltaI,
          diameterM: toDecimalString(v.diameterM.toFixed(), 4),
          cylinderHeightM: toDecimalString(v.cylinderHeightM.toFixed(), 4),
          coneHeightM: toDecimalString(v.coneHeightM.toFixed(), 4),
          maxBedHeightM: toDecimalString(v.maxBedHeightM.toFixed(), 4),
          maxTorquePct: toDecimalString(v.maxTorquePct.toFixed(), 4),
          status: v.status,
        }),
      );

    const reagents = row.reagents
      .map((entry) => entry.reagent)
      .sort((a, b) => a.code.localeCompare(b.code))
      .map((r) =>
        Object.freeze({
          id: r.id,
          code: r.code,
          name: r.name,
          stage: r.stage,
          baseUnit: mapReagentUnit(r.baseUnit),
          maxPhysicalLimit: toDecimalString(r.maxPhysicalLimit.toFixed(), 6),
          status: r.status,
        }),
      );

    return Object.freeze({
      circuit,
      vessels: Object.freeze(vessels),
      reagents: Object.freeze(reagents),
    });
  }
}
