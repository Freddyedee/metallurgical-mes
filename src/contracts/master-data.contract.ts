import type {
  DecimalString,
  ElementBaseUnit,
  ElementClassification,
  InfrastructureStatus,
  MineralClassification,
  ProcessingRoute,
  ReagentStage,
  ReagentUnit,
  ThickenerStream,
} from "./common.types";

export type EntityOperationalStatus = "ACTIVO" | "INACTIVO" | "SUSPENDIDO";

// --- RF-003: Proveedores y Flota ---
export interface MineSummaryDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly concessionCode: string;
  readonly status: EntityOperationalStatus;
}

export interface DriverSummaryDto {
  readonly id: string;
  readonly documentId: string;
  readonly fullName: string;
  readonly mineId: string;
  readonly status: EntityOperationalStatus;
}

export interface VehicleWithMineDto {
  readonly id: string;
  readonly plate: string;
  readonly mineId: string;
  readonly mineName: string;
  readonly mineStatus: EntityOperationalStatus;
  readonly maxCapacityT: DecimalString;
  readonly historicalTareT: DecimalString;
  readonly status: EntityOperationalStatus;
}

// --- RF-004: Elementos, Minerales y Reactivos ---
export interface ChemicalElementDto {
  readonly code: string; // "Cu" | "Zn" | "Au" | "As" | "Hg" | ...
  readonly name: string;
  readonly classification: ElementClassification;
  readonly baseUnit: ElementBaseUnit;
  readonly minPhysicalValue: DecimalString;
  readonly maxPhysicalValue: DecimalString;
  readonly status: "ACTIVO" | "INACTIVO";
}

export interface MineralTypeDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly classification: MineralClassification;
  readonly processingRoute: ProcessingRoute;
  readonly trackedElementCodes: readonly string[];
  readonly status: "ACTIVO" | "INACTIVO";
}

export interface ReagentDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly applicableStage: ReagentStage;
  readonly dosageUnit: ReagentUnit;
  readonly maxIntervalLimit: DecimalString;
  readonly status: "ACTIVO" | "INACTIVO";
}

// --- RF-005: Infraestructura (Circuitos, Stockpiles, Espesadores, Almacenes; SIN tolvas) ---
export interface ProcessingCircuitDto {
  readonly id: string;
  readonly code: string; // e.g., "CIR-FLOT-01"
  readonly name: string;
  readonly processingRoute: ProcessingRoute;
  readonly status: InfrastructureStatus;
}

export interface StockpileFacilityDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly processingRoute: ProcessingRoute;
  readonly maxCapacityTms: DecimalString;
  readonly status: InfrastructureStatus;
}

export interface ThickenerFacilityDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly stream: ThickenerStream;
  readonly innerDiameterM: DecimalString;
  readonly cylinderHeightM: DecimalString;
  readonly coneHeightM: DecimalString;
  readonly maxBedHeightM: DecimalString;
  readonly maxTorquePct: DecimalString;
  readonly status: InfrastructureStatus;
}

export interface ConcentrateWarehouseDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly primaryElementCode: string;
  readonly maxCapacityTms: DecimalString;
  readonly status: InfrastructureStatus;
}

/**
 * Puerto de consulta de Datos Maestros expuesto por M0.2 (master_data)
 * para consumo en solo lectura de M1, M2, M3 y M4.
 */
export interface MasterDataQueryPort {
  // RF-003
  findMineById(mineId: string): Promise<MineSummaryDto | null>;
  listActiveMines(): Promise<readonly MineSummaryDto[]>;
  findVehicleWithMineById(vehicleId: string): Promise<VehicleWithMineDto | null>;
  listActiveDriversByMine(mineId: string): Promise<readonly DriverSummaryDto[]>;

  // RF-004
  listActiveElements(): Promise<readonly ChemicalElementDto[]>;
  findElementsByCodes(codes: readonly string[]): Promise<readonly ChemicalElementDto[]>;
  findMineralTypeById(mineralTypeId: string): Promise<MineralTypeDto | null>;
  listActiveMineralTypes(): Promise<readonly MineralTypeDto[]>;
  listActiveReagents(): Promise<readonly ReagentDto[]>;

  // RF-005
  findCircuitById(circuitId: string): Promise<ProcessingCircuitDto | null>;
  listActiveCircuits(): Promise<readonly ProcessingCircuitDto[]>;
  findStockpileById(stockpileId: string): Promise<StockpileFacilityDto | null>;
  listActiveStockpilesByRoute(route: ProcessingRoute): Promise<readonly StockpileFacilityDto[]>;
  listConcentrateThickenersForCubication(): Promise<readonly ThickenerFacilityDto[]>;
  findThickenerById(thickenerId: string): Promise<ThickenerFacilityDto | null>;
  findConcentrateWarehouseById(warehouseId: string): Promise<ConcentrateWarehouseDto | null>;
  listActiveConcentrateWarehouses(): Promise<readonly ConcentrateWarehouseDto[]>;
}