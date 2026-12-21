import type { RoleCode } from "@/modules/identity/domain/role";

export type DecimalString = string;

export type ProcessingRoute = "FLOTACION" | "LIXIVIACION";

export type MineralClassification = "SUPERFICIAL_OXIDOS" | "PROFUNDA_SULFUROS";

export type ElementClassification = "METAL_VALIOSO" | "IMPUREZA_PENALIZABLE";

export type ElementBaseUnit = "%" | "g/t" | "ppm";

export type ReagentUnit = "g/t" | "kg/h" | "L/min" | "kg";

export type ReagentStage = "LIXIVIACION" | "FLOTACION" | "REGULACION_PH" | "ESPESAMIENTO";

export type InfrastructureStatus = "ACTIVO" | "EN_MANTENIMIENTO" | "INACTIVO";

export type ThickenerStream = "CONCENTRADO" | "RELAVES";

export type CircuitProductModel = "TWO_PRODUCTS" | "THREE_PRODUCTS";

export interface ActorAuditRef {
  readonly actorId: string;
  readonly actorRole: RoleCode;
}

export interface ElementGradeValue {
  readonly elementCode: string;
  readonly unit: ElementBaseUnit;
  readonly value: DecimalString;
}