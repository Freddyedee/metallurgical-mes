import { describe, expect, it } from "vitest";
import {
  PASSWORD_POLICY_LIMITS,
  PasswordPolicyError,
  validateAndNormalizePassword,
} from "@/modules/identity/domain/password-policy";

describe("E5 — PasswordPolicy (NIST SP 800-63B, E4 D1 / C-E4-02)", () => {
  it("acepta contraseñas válidas de >= 15 caracteres hasta 128 sin recortar espacios", () => {
    const withSpaces = "  frase segura de planta 2026  ";
    expect(validateAndNormalizePassword(withSpaces)).toBe(withSpaces);

    const maxLen = "A".repeat(PASSWORD_POLICY_LIMITS.maxLength - 1) + "b";
    expect(validateAndNormalizePassword(maxLen).length).toBe(PASSWORD_POLICY_LIMITS.maxLength);
  });

  it("rechaza contraseñas menores a 15 o mayores a 128 caracteres", () => {
    expect(() => validateAndNormalizePassword("corta123456789")).toThrow(PasswordPolicyError);
    expect(() => validateAndNormalizePassword("x".repeat(129))).toThrow(PasswordPolicyError);
  });

  it("rechaza contraseñas comunes, secuencias triviales y repeticiones", () => {
    expect(() => validateAndNormalizePassword("password12345678")).toThrow(PasswordPolicyError);
    expect(() => validateAndNormalizePassword("1234567890123456")).toThrow(PasswordPolicyError);
    expect(() => validateAndNormalizePassword("aaaaaaaaaaaaaaaa")).toThrow(PasswordPolicyError);
    expect(() => validateAndNormalizePassword("abababababababab")).toThrow(PasswordPolicyError);
    expect(() => validateAndNormalizePassword("abcdefghijklmnop")).toThrow(PasswordPolicyError);
  });

  it("rechaza contraseñas que contienen datos identificativos de la cuenta o del sistema", () => {
    expect(() =>
      validateAndNormalizePassword("mi-clave-jperez-2026!", {
        loginIdentifier: "jperez",
        email: "jperez@planta.example",
        firstName: "Juan",
        lastName: "Pérez",
      }),
    ).toThrow(PasswordPolicyError);

    expect(() => validateAndNormalizePassword("clave-metallurgical-mes-2026")).toThrow(
      PasswordPolicyError,
    );
  });
});
