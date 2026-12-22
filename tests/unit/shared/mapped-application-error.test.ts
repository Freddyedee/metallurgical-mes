import { describe, expect, it } from "vitest";
import {
  STANDARD_ACTION_ERROR_CODES as ACTION_RESULT_STANDARD_CODES,
  type ActionErrorCode,
  type StandardActionErrorCode as ActionResultStandardCode,
} from "@/app/_shared/action-result";
import {
  STANDARD_ACTION_ERROR_CODES as APP_SHARED_STANDARD_CODES,
  isMappedApplicationError as appSharedIsMappedApplicationError,
  isStandardActionErrorCode as appSharedIsStandardActionErrorCode,
} from "@/app/_shared/mapped-application-error";
import {
  STANDARD_ACTION_ERROR_CODES,
  isMappedApplicationError,
  isStandardActionErrorCode,
  type StandardActionErrorCode,
} from "@/shared/errors/mapped-application-error";

const EXPECTED_CODES = [
  "VALIDATION_ERROR",
  "BUSINESS_RULE_VIOLATION",
  "CONFLICT",
  "NOT_FOUND",
  "FORBIDDEN",
  "UNAUTHENTICATED",
  "INTERNAL_ERROR",
  "INDETERMINATE",
] as const;

class StructuralModuleError extends Error {
  readonly code: StandardActionErrorCode;
  readonly fieldErrors?: Readonly<Record<string, string>>;

  constructor(
    code: StandardActionErrorCode,
    message: string,
    fieldErrors?: Readonly<Record<string, string>>,
  ) {
    super(message);
    this.name = "StructuralModuleError";
    this.code = code;
    if (fieldErrors !== undefined) {
      this.fieldErrors = fieldErrors;
    }
  }
}

describe("mapped-application-error (WP-0.4)", () => {
  it("congela exactamente los 8 códigos transversales estándar", () => {
    expect(Object.isFrozen(STANDARD_ACTION_ERROR_CODES)).toBe(true);
    expect([...STANDARD_ACTION_ERROR_CODES]).toEqual([...EXPECTED_CODES]);
    expect(STANDARD_ACTION_ERROR_CODES).toHaveLength(8);
  });

  it("re-exporta de forma consistente desde src/app/_shared/", () => {
    expect(APP_SHARED_STANDARD_CODES).toBe(STANDARD_ACTION_ERROR_CODES);
    expect(ACTION_RESULT_STANDARD_CODES).toBe(STANDARD_ACTION_ERROR_CODES);
    expect(appSharedIsMappedApplicationError).toBe(isMappedApplicationError);
    expect(appSharedIsStandardActionErrorCode).toBe(isStandardActionErrorCode);

    // Garantía en compilación de que StandardActionErrorCode es subtipo de ActionErrorCode.
    const standardCode: ActionResultStandardCode = "BUSINESS_RULE_VIOLATION";
    const actionCode: ActionErrorCode = standardCode;
    expect(actionCode).toBe("BUSINESS_RULE_VIOLATION");
  });

  it("valida únicamente los 8 códigos estándar en isStandardActionErrorCode", () => {
    for (const code of EXPECTED_CODES) {
      expect(isStandardActionErrorCode(code)).toBe(true);
    }

    for (const invalid of [
      "INVALID_INPUT",
      "DEPENDENCY_UNAVAILABLE",
      "INVALID_CREDENTIALS",
      "P2002",
      "CUSTOM_CODE",
      "",
      null,
      undefined,
      123,
    ]) {
      expect(isStandardActionErrorCode(invalid)).toBe(false);
    }
  });

  it.each(EXPECTED_CODES)(
    "acepta subclases estructurales de Error y objetos planos con código %s (con y sin fieldErrors)",
    (code) => {
      const errorInstance = new StructuralModuleError(code, "Error de dominio");
      expect(isMappedApplicationError(errorInstance)).toBe(true);

      const errorWithFields = new StructuralModuleError(code, "Error con campos", {
        lotCode: "El código de lote es obligatorio.",
      });
      expect(isMappedApplicationError(errorWithFields)).toBe(true);

      const plainObject = { code, message: "Mensaje controlado" };
      expect(isMappedApplicationError(plainObject)).toBe(true);

      const plainObjectWithNullProtoFields = {
        code,
        message: "Mensaje con diccionario null-proto",
        fieldErrors: Object.assign(Object.create(null) as Record<string, string>, {
          moisturePercent: "Debe estar entre 0 y 100.",
        }),
      };
      expect(isMappedApplicationError(plainObjectWithNullProtoFields)).toBe(true);
    },
  );

  it("rechaza defensivamente valores nulos, primitivos, arrays y errores sin contrato válido", () => {
    const invalidInputs: unknown[] = [
      null,
      undefined,
      "VALIDATION_ERROR",
      42,
      true,
      [],
      new Error("Error estándar sin código"),
      { code: "INVALID_INPUT", message: "Código legado no estándar" },
      { code: "DEPENDENCY_UNAVAILABLE", message: "Código legado no estándar" },
      { code: "P2002", message: "Código de Prisma" },
      { code: "CUSTOM", message: "Código arbitrario" },
      { code: "VALIDATION_ERROR", message: "" },
      { code: "VALIDATION_ERROR", message: "   " },
      { code: "VALIDATION_ERROR", message: 123 },
      { code: "VALIDATION_ERROR", message: null },
      { code: "VALIDATION_ERROR" },
      { code: "VALIDATION_ERROR", message: "Ok", fieldErrors: null },
      { code: "VALIDATION_ERROR", message: "Ok", fieldErrors: ["campo"] },
      { code: "VALIDATION_ERROR", message: "Ok", fieldErrors: new Date() },
      { code: "VALIDATION_ERROR", message: "Ok", fieldErrors: { a: 123 } },
      { code: "VALIDATION_ERROR", message: "Ok", fieldErrors: { a: true } },
      { code: "VALIDATION_ERROR", message: "Ok", fieldErrors: { a: undefined } },
      { code: "VALIDATION_ERROR", message: "Ok", fieldErrors: { a: ["msg"] } },
      { code: "VALIDATION_ERROR", message: "Ok", fieldErrors: { a: "ok", b: 42 } },
    ];

    for (const input of invalidInputs) {
      expect(isMappedApplicationError(input)).toBe(false);
    }
  });
});
