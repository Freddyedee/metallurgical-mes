/**
 * Tipos y validación en tiempo de ejecución para cargas JSON serializables.
 *
 * Módulo puro: sin dependencias de infraestructura ni módulos de negocio (D-03).
 * Usado por auditoría (RF-007) y eventos críticos (RF-039).
 */
export type JsonPrimitive = string | number | boolean | null;

export type JsonArray = readonly JsonValue[];

export type JsonObject = { readonly [key: string]: JsonValue };

export type JsonValue = JsonPrimitive | JsonObject | JsonArray;

function isPlainObject(value: object): value is Record<string, unknown> {
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function checkJsonValue(value: unknown, seen: WeakSet<object>): boolean {
  if (value === null) {
    return true;
  }

  switch (typeof value) {
    case "string":
    case "boolean":
      return true;
    case "number":
      return Number.isFinite(value);
    case "undefined":
    case "function":
    case "symbol":
    case "bigint":
      return false;
    case "object":
      break;
  }

  if (seen.has(value)) {
    return false;
  }

  if (Array.isArray(value)) {
    seen.add(value);
    try {
      for (let i = 0; i < value.length; i += 1) {
        if (!(i in value) || !checkJsonValue(value[i], seen)) {
          return false;
        }
      }
      return true;
    } finally {
      seen.delete(value);
    }
  }

  if (!isPlainObject(value)) {
    return false;
  }

  seen.add(value);
  try {
    for (const key of Object.keys(value)) {
      if (!checkJsonValue(value[key], seen)) {
        return false;
      }
    }
    return true;
  } finally {
    seen.delete(value);
  }
}

/**
 * Type guard estricto para valores JSON válidos.
 * Rechaza `undefined`, `NaN`, `Infinity`, funciones, símbolos, `bigint`,
 * arreglos dispersos, referencias circulares y objetos no planos (`Date`, `Map`, etc.).
 */
export function isJsonValue(value: unknown): value is JsonValue {
  return checkJsonValue(value, new WeakSet<object>());
}
