/**
 * Contrato público de lectura de Datos Maestros (M 0.2 / RF-003 a RF-005).
 *
 * Puerto inbound consumido por S1–S4 (P1, P2, P3, P4).
 * Mapea los modelos reales de `prisma/schema/master-data.prisma`:
 * `Mine`, `Driver`, `Vehicle`, `ChemicalElement`, `OreType`, `OreTypeElement`,
 * `Reagent`, `Stockpile`, `Thickener`, `ConcentrateWarehouse`,
 * `ProcessCircuit`, `ProcessCircuitThickener`, `ProcessCircuitReagent`.
 */
import type { DecimalString } from "@/shared/decimal/decimal";
import type {
  MappedApplicationError,
  StandardActionErrorCode,
} from "@/shared/errors/mapped-application-error";

export type SupplierEntityStatusDto = "ACTIVO" | "INACTIVO" | "SUSPENDIDO";
export type CatalogStatusDto = "ACTIVO" | "INACTIVO";
export type InfrastructureStatusDto = "ACTIVO" | "EN_MANTENIMIENTO" | "INACTIVO";
export type ChemicalElementClassificationDto = "METAL_VALIOSO" | "IMPUREZA_PENALIZABLE";
export type ChemicalElementUnitDto = "%" | "g/t" | "ppm";
export type OreClassificationDto = "SUPERFICIAL_OXIDOS" | "PROFUNDA_SULFUROS";
export type ProcessRouteDto = "FLOTACION" | "LIXIVIACION";
export type ReagentStageDto = "LIXIVIACION" | "FLOTACION" | "REGULACION_PH" | "ESPESAMIENTO";
export type ReagentUnitDto = "g/t" | "kg/h" | "L/min";
export type ThickenerStreamDto = "CONCENTRADO" | "FILTRO" | "RELAVES";
export type BalanceModelDto = "2_PRODUCTOS" | "3_PRODUCTOS";

export interface MineDto {
  readonly id: string;
  readonly code: string;
  readonly legalName: string;
  readonly concession: string;
  readonly status: SupplierEntityStatusDto;
}

export interface DriverDto {
  readonly id: string;
  readonly documentNumber: string;
  readonly fullName: string;
  readonly mineId: string;
  readonly status: SupplierEntityStatusDto;
}

export interface VehicleWithHistoryDto {
  readonly id: string;
  readonly plate: string;
  readonly mineId: string;
  readonly mineCode: string;
  readonly mineLegalName: string;
  readonly maxLegalCapacityT: DecimalString;
  readonly referenceTareT: DecimalString;
  readonly status: SupplierEntityStatusDto;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface ChemicalElementDto {
  readonly id: string;
  readonly symbol: string;
  readonly name: string;
  readonly classification: ChemicalElementClassificationDto;
  readonly baseUnit: ChemicalElementUnitDto;
  readonly minRange: DecimalString;
  readonly maxRange: DecimalString;
  readonly status: CatalogStatusDto;
}

export interface MineralTypeDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly classification: OreClassificationDto;
  readonly processRoute: ProcessRouteDto;
  readonly status: CatalogStatusDto;
  readonly trackedElements: ReadonlyArray<ChemicalElementDto>;
}

export interface ReagentDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly stage: ReagentStageDto;
  readonly baseUnit: ReagentUnitDto;
  readonly maxPhysicalLimit: DecimalString;
  readonly status: CatalogStatusDto;
}

export interface StockpileDto {
  readonly id: string;
  readonly code: string;
  readonly zone: string;
  readonly processRoute: ProcessRouteDto;
  readonly maxCapacityTms: DecimalString;
  readonly status: InfrastructureStatusDto;
}

export interface ProcessVesselDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly stream: ThickenerStreamDto;
  readonly includeInDeltaI: boolean;
  readonly diameterM: DecimalString;
  readonly cylinderHeightM: DecimalString;
  readonly coneHeightM: DecimalString;
  readonly maxBedHeightM: DecimalString;
  readonly maxTorquePct: DecimalString;
  readonly status: InfrastructureStatusDto;
}

export interface ConcentrateWarehouseDto {
  readonly id: string;
  readonly code: string;
  readonly warehouseName: string;
  readonly primaryElementId: string;
  readonly primaryElementSymbol: string;
  readonly maxCapacityTms: DecimalString;
  readonly status: InfrastructureStatusDto;
}

export interface ProcessCircuitDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly processRoute: ProcessRouteDto;
  readonly balanceModel: BalanceModelDto;
  readonly status: InfrastructureStatusDto;
}

export interface CircuitTopologyDto {
  readonly circuit: ProcessCircuitDto;
  readonly vessels: ReadonlyArray<ProcessVesselDto>;
  readonly reagents: ReadonlyArray<ReagentDto>;
}

export class MasterDataQueryError extends Error implements MappedApplicationError {
  readonly code: StandardActionErrorCode;
  readonly fieldErrors?: Readonly<Record<string, string>>;

  constructor(
    code: StandardActionErrorCode,
    message: string,
    fieldErrors?: Readonly<Record<string, string>>,
  ) {
    super(message);
    this.name = "MasterDataQueryError";
    this.code = code;
    if (fieldErrors !== undefined) {
      this.fieldErrors = fieldErrors;
    }
  }
}

export interface MasterDataQueryService {
  getActiveMines(): Promise<ReadonlyArray<MineDto>>;
  getActiveDriversByMine(mineId: string): Promise<ReadonlyArray<DriverDto>>;
  getVehicleWithHistory(vehicleId: string): Promise<VehicleWithHistoryDto | null>;
  getActiveElements(): Promise<ReadonlyArray<ChemicalElementDto>>;
  getMineralType(id: string): Promise<MineralTypeDto | null>;
  getActiveReagents(): Promise<ReadonlyArray<ReagentDto>>;
  getActiveStockpiles(): Promise<ReadonlyArray<StockpileDto>>;
  getActiveProcessVessels(): Promise<ReadonlyArray<ProcessVesselDto>>;
  getActiveWarehouses(): Promise<ReadonlyArray<ConcentrateWarehouseDto>>;
  getActiveCircuits(): Promise<ReadonlyArray<ProcessCircuitDto>>;
  /** Todos los circuitos con su estado, para mostrar los no disponibles (RF-025, D5-3). */
  getCircuits(): Promise<ReadonlyArray<ProcessCircuitDto>>;
  getCircuitTopology(circuitId: string): Promise<CircuitTopologyDto | null>;
}
