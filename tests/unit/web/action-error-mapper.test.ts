import { describe, expect, it } from "vitest";
import {
  DEPENDENCY_UNAVAILABLE_MESSAGE,
  UNIFORM_INVALID_CREDENTIALS_MESSAGE,
  isNextNavigationError,
  mapActionError,
} from "@/app/_server/action-error-mapper";
import { ConfigurationApplicationError } from "@/modules/configuration/application/errors/configuration-application-error";
import { IdentityApplicationError } from "@/modules/identity/application/errors/identity-application-error";

describe("action-error-mapper (E6)", () => {
  it("detecta señales de navegación de Next.js sin confundir errores normales", () => {
    expect(isNextNavigationError({ digest: "NEXT_REDIRECT;replace;/;307;" })).toBe(true);
    expect(isNextNavigationError({ digest: "NEXT_NOT_FOUND" })).toBe(true);
    expect(isNextNavigationError(new Error("normal error"))).toBe(false);
    expect(isNextNavigationError(null)).toBe(false);
  });

  it("mapea INVALID_CREDENTIALS con mensaje uniforme distinto al de disponibilidad", () => {
    const mapped = mapActionError(
      new IdentityApplicationError("INVALID_CREDENTIALS", "detalle interno"),
    );
    expect(mapped).toEqual({
      status: "error",
      code: "INVALID_CREDENTIALS",
      message: UNIFORM_INVALID_CREDENTIALS_MESSAGE,
    });
    expect(mapped.message).not.toBe(DEPENDENCY_UNAVAILABLE_MESSAGE);
  });

  it("mapea duplicados de identificador y correo con errores de campo seguros", () => {
    const dupId = mapActionError(
      new IdentityApplicationError("DUPLICATE_IDENTIFIER", "dup", "loginIdentifier"),
    );
    expect(dupId.code).toBe("DUPLICATE_IDENTIFIER");
    expect(dupId.fieldErrors?.loginIdentifier).toBeTruthy();

    const dupEmail = mapActionError(
      new IdentityApplicationError("DUPLICATE_EMAIL", "dup", "email"),
    );
    expect(dupEmail.code).toBe("DUPLICATE_EMAIL");
    expect(dupEmail.fieldErrors?.email).toBeTruthy();
  });

  it("distingue conflictos, fallo confirmado y resultado indeterminado en Configuration", () => {
    const conflict = mapActionError(new ConfigurationApplicationError("CONFLICT", "conflict"));
    expect(conflict.code).toBe("CONFLICT");

    const indeterminate = mapActionError(
      new ConfigurationApplicationError("DEPENDENCY_FAILURE", "unknown commit", undefined, "INDETERMINATE"),
    );
    expect(indeterminate.code).toBe("INDETERMINATE");

    const confirmed = mapActionError(
      new ConfigurationApplicationError("DEPENDENCY_FAILURE", "db down", undefined, "CONFIRMED_FAILURE"),
    );
    expect(confirmed.code).toBe("DEPENDENCY_UNAVAILABLE");
  });

  it("oculta detalles internos o SQL ante excepciones no controladas", () => {
    const mapped = mapActionError(
      new Error("PrismaClientKnownRequestError: SELECT * FROM identity.users password_hash"),
    );
    expect(mapped).toEqual({
      status: "error",
      code: "DEPENDENCY_UNAVAILABLE",
      message: DEPENDENCY_UNAVAILABLE_MESSAGE,
    });
    expect(mapped.message).not.toContain("Prisma");
    expect(mapped.message).not.toContain("SELECT");
  });
});
