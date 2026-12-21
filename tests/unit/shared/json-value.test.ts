import { describe, expect, it } from "vitest";
import { isJsonValue } from "@/shared/json/json-value";

describe("shared/json/json-value", () => {
  it("acepta primitivos JSON válidos", () => {
    expect(isJsonValue("texto")).toBe(true);
    expect(isJsonValue("")).toBe(true);
    expect(isJsonValue(0)).toBe(true);
    expect(isJsonValue(123.45)).toBe(true);
    expect(isJsonValue(-9)).toBe(true);
    expect(isJsonValue(true)).toBe(true);
    expect(isJsonValue(false)).toBe(true);
    expect(isJsonValue(null)).toBe(true);
  });

  it("acepta objetos planos, arreglos anidados y DAGs no circulares", () => {
    const sharedLeaf = { tms: "50.6000", grade: "25.2500" };
    const nullProto = Object.create(null) as Record<string, unknown>;
    nullProto.status = "BALANCE_CERTIFICADO";

    expect(
      isJsonValue({
        eventId: "evt-001",
        tags: ["FLOTACION", "2_PRODUCTOS", null, 2, true],
        first: sharedLeaf,
        second: sharedLeaf,
        meta: nullProto,
      }),
    ).toBe(true);
  });

  it("rechaza undefined, NaN, Infinity, funciones, símbolos y bigint", () => {
    expect(isJsonValue(undefined)).toBe(false);
    expect(isJsonValue(Number.NaN)).toBe(false);
    expect(isJsonValue(Number.POSITIVE_INFINITY)).toBe(false);
    expect(isJsonValue(Number.NEGATIVE_INFINITY)).toBe(false);
    expect(isJsonValue(() => 1)).toBe(false);
    expect(isJsonValue(Symbol("x"))).toBe(false);
    expect(isJsonValue(BigInt(10))).toBe(false);

    expect(isJsonValue({ a: undefined })).toBe(false);
    expect(isJsonValue({ a: Number.NaN })).toBe(false);
    expect(isJsonValue({ fn: () => "no" })).toBe(false);
    expect(isJsonValue([1, undefined, 3])).toBe(false);
    expect(isJsonValue([1, () => 2])).toBe(false);
  });

  it("rechaza objetos no planos, arreglos dispersos y referencias circulares", () => {
    expect(isJsonValue(new Date())).toBe(false);
    expect(isJsonValue(/abc/)).toBe(false);
    expect(isJsonValue(new Map())).toBe(false);
    expect(isJsonValue(new Set())).toBe(false);

    const sparse = new Array<number>(2);
    sparse[0] = 1;
    expect(isJsonValue(sparse)).toBe(false);

    const circular: Record<string, unknown> = { ok: true };
    circular.self = circular;
    expect(isJsonValue(circular)).toBe(false);
  });
});
