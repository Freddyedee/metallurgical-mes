import { describe, expect, it } from "vitest";
import {
  DEPENDENCY_UNAVAILABLE_MESSAGE,
  INTERNAL_ERROR_MESSAGE,
  UNIFORM_INVALID_CREDENTIALS_MESSAGE,
  isNextNavigationError,
  mapActionError,
} from "@/app/_server/action-error-mapper";
import {
  STANDARD_ACTION_ERROR_CODES,
  type StandardActionErrorCode,
} from "@/app/_shared/action-result";
import {
  ConfigurationApplicationError,
  type ConfigurationApplicationErrorCode,
} from "@/modules/configuration/application/errors/configuration-application-error";
import {
  IdentityApplicationError,
  type IdentityApplicationErrorCode,
} from "@/modules/identity/application/errors/identity-application-error";

class FakeReceptionError extends Error {
  readonly code: StandardActionErrorCode;
  readonly fieldErrors?: Readonly<Record<string, string>>;

  constructor(
    code: StandardActionErrorCode,
    message: string,
    fieldErrors?: Readonly<Record<string, string>>,
  ) {
    super(message);
    this.name = "FakeReceptionError";
    this.code = code;
    if (fieldErrors !== undefined) {
      this.fieldErrors = fieldErrors;
    }
  }
}

describe("action-error-mapper (E6 + WP-0.4)", () => {
  it("detecta señales de navegación de Next.js sin confundir errores normales", () => {
    expect(isNextNavigationError({ digest: "NEXT_REDIRECT;replace;/;307;" })).toBe(true);
    expect(isNextNavigationError({ digest: "NEXT_NOT_FOUND" })).toBe(true);
    expect(isNextNavigationError({ digest: "NEXT_HTTP_ERROR_FALLBACK;403" })).toBe(true);
    expect(isNextNavigationError(new Error("normal error"))).toBe(false);
    expect(isNextNavigationError(null)).toBe(false);
  });

  it("relanza errores de navegación de Next.js sin capturarlos", () => {
    const redirectError = { digest: "NEXT_REDIRECT;replace;/login;307;" };
    const notFoundError = { digest: "NEXT_NOT_FOUND" };
    const fallbackError = { digest: "NEXT_HTTP_ERROR_FALLBACK;403" };

    expect(() => mapActionError(redirectError)).toThrow(redirectError as never);
    expect(() => mapActionError(notFoundError)).toThrow(notFoundError as never);
    expect(() => mapActionError(fallbackError)).toThrow(fallbackError as never);
  });

  it("mapea todas las ramas legadas de IdentityApplicationError", () => {
    const cases: ReadonlyArray<{
      readonly inputCode: IdentityApplicationErrorCode;
      readonly field?: string;
      readonly expectedCode: string;
      readonly expectedField?: string;
    }> = [
      {
        inputCode: "INVALID_CREDENTIALS",
        expectedCode: "INVALID_CREDENTIALS",
      },
      {
        inputCode: "UNAUTHENTICATED",
        expectedCode: "UNAUTHENTICATED",
      },
      {
        inputCode: "FORBIDDEN",
        expectedCode: "FORBIDDEN",
      },
      {
        inputCode: "INVALID_INPUT",
        field: "firstName",
        expectedCode: "INVALID_INPUT",
        expectedField: "firstName",
      },
      {
        inputCode: "INVALID_ROLE",
        field: "role",
        expectedCode: "INVALID_INPUT",
        expectedField: "role",
      },
      {
        inputCode: "DUPLICATE_IDENTIFIER",
        field: "loginIdentifier",
        expectedCode: "DUPLICATE_IDENTIFIER",
        expectedField: "loginIdentifier",
      },
      {
        inputCode: "DUPLICATE_EMAIL",
        field: "email",
        expectedCode: "DUPLICATE_EMAIL",
        expectedField: "email",
      },
      {
        inputCode: "USER_NOT_FOUND",
        expectedCode: "USER_NOT_FOUND",
      },
      {
        inputCode: "LAST_ACTIVE_ADMIN",
        expectedCode: "LAST_ACTIVE_ADMIN",
      },
      {
        inputCode: "SELF_DEACTIVATION",
        expectedCode: "SELF_DEACTIVATION",
      },
      {
        inputCode: "SELF_SESSION_REVOCATION",
        expectedCode: "SELF_SESSION_REVOCATION",
      },
      {
        inputCode: "DEPENDENCY_FAILURE",
        expectedCode: "DEPENDENCY_UNAVAILABLE",
      },
    ];

    for (const testCase of cases) {
      const mapped = mapActionError(
        new IdentityApplicationError(testCase.inputCode, "detalle controlado", testCase.field),
      );
      expect(mapped.status).toBe("error");
      expect(mapped.code).toBe(testCase.expectedCode);
      if (testCase.expectedField) {
        expect(mapped.fieldErrors?.[testCase.expectedField]).toBeTruthy();
      }
      if (testCase.inputCode === "INVALID_CREDENTIALS") {
        expect(mapped.message).toBe(UNIFORM_INVALID_CREDENTIALS_MESSAGE);
        expect(mapped.message).not.toBe(DEPENDENCY_UNAVAILABLE_MESSAGE);
      }
      if (testCase.inputCode === "DEPENDENCY_FAILURE") {
        expect(mapped.message).toBe(DEPENDENCY_UNAVAILABLE_MESSAGE);
      }
    }
  });

  it("mapea todas las ramas legadas de ConfigurationApplicationError (incluido INDETERMINATE)", () => {
    const simpleCodes: ReadonlyArray<{
      readonly inputCode: Exclude<ConfigurationApplicationErrorCode, "DEPENDENCY_FAILURE">;
      readonly field?: string;
      readonly expectedCode: string;
    }> = [
      { inputCode: "UNAUTHENTICATED", expectedCode: "UNAUTHENTICATED" },
      { inputCode: "FORBIDDEN", expectedCode: "FORBIDDEN" },
      { inputCode: "INVALID_INPUT", field: "reason", expectedCode: "INVALID_INPUT" },
      {
        inputCode: "INVALID_SECURITY_POLICY",
        field: "maxFailedAttempts",
        expectedCode: "INVALID_SECURITY_POLICY",
      },
      { inputCode: "CONFLICT", expectedCode: "CONFLICT" },
    ];

    for (const testCase of simpleCodes) {
      const mapped = mapActionError(
        new ConfigurationApplicationError(testCase.inputCode, "detalle controlado", testCase.field),
      );
      expect(mapped.code).toBe(testCase.expectedCode);
      if (testCase.field) {
        expect(mapped.fieldErrors?.[testCase.field]).toBe("detalle controlado");
      }
    }

    const indeterminate = mapActionError(
      new ConfigurationApplicationError(
        "DEPENDENCY_FAILURE",
        "unknown commit",
        undefined,
        "INDETERMINATE",
      ),
    );
    expect(indeterminate.code).toBe("INDETERMINATE");

    const confirmed = mapActionError(
      new ConfigurationApplicationError(
        "DEPENDENCY_FAILURE",
        "db down",
        undefined,
        "CONFIRMED_FAILURE",
      ),
    );
    expect(confirmed.code).toBe("DEPENDENCY_UNAVAILABLE");
  });

  it.each(STANDARD_ACTION_ERROR_CODES)(
    "mapea automáticamente un error estructural de módulo nuevo con código %s",
    (code) => {
      const withoutFields = mapActionError(
        new FakeReceptionError(code, `Fallo controlado (${code}).`),
      );
      expect(withoutFields).toEqual({
        status: "error",
        code,
        message: `Fallo controlado (${code}).`,
      });

      const withFields = mapActionError(
        new FakeReceptionError(code, `Fallo con detalle (${code}).`, {
          netWeightT: "El peso neto debe ser positivo.",
        }),
      );
      expect(withFields).toEqual({
        status: "error",
        code,
        message: `Fallo con detalle (${code}).`,
        fieldErrors: {
          netWeightT: "El peso neto debe ser positivo.",
        },
      });
    },
  );

  it("ignora objetos mal formados que no cumplen MappedApplicationError y devuelve INTERNAL_ERROR seguro", () => {
    const malformedErrors: unknown[] = [
      { code: "CUSTOM_ERROR", message: "detalle secreto interno" },
      { code: "VALIDATION_ERROR", message: "   " },
      { code: "CONFLICT", message: "no exponer", fieldErrors: { campo: 123 } },
      { code: "INVALID_INPUT", message: "código legado sin clase oficial" },
      null,
      undefined,
    ];

    for (const malformed of malformedErrors) {
      const mapped = mapActionError(malformed);
      expect(mapped).toEqual({
        status: "error",
        code: "INTERNAL_ERROR",
        message: INTERNAL_ERROR_MESSAGE,
      });
      expect(mapped.message).not.toContain("secreto");
      expect(mapped.message).not.toContain("no exponer");
    }
  });

  it("oculta detalles internos o SQL ante excepciones no controladas y devuelve INTERNAL_ERROR", () => {
    const prismaMapped = mapActionError(
      new Error("PrismaClientKnownRequestError: SELECT * FROM identity.users password_hash"),
    );
    expect(prismaMapped).toEqual({
      status: "error",
      code: "INTERNAL_ERROR",
      message: INTERNAL_ERROR_MESSAGE,
    });
    expect(prismaMapped.message).not.toContain("Prisma");
    expect(prismaMapped.message).not.toContain("SELECT");

    const dbMapped = mapActionError(
      new Error("secret db password / relation does not exist"),
    );
    expect(dbMapped).toEqual({
      status: "error",
      code: "INTERNAL_ERROR",
      message: INTERNAL_ERROR_MESSAGE,
    });
    expect(dbMapped.message).not.toContain("secret db password");
    expect(dbMapped.message).not.toContain("relation does not exist");
  });
});
