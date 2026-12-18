/**
 * Política pura de validación de contraseñas conforme a NIST SP 800-63B (E4 D1 / C-E4-02).
 *
 * - Longitud mínima: 15 caracteres (factor único sin MFA en M0.1).
 * - Longitud máxima operativa: 128 caracteres (>= 64, sin truncamiento silencioso).
 * - No aplica trim(): los espacios forman parte válida de la contraseña.
 * - Normalización Unicode consistente (NFC) para evaluación de longitud y reglas.
 * - Rechaza contraseñas comunes/comprometidas, repeticiones/secuencias triviales
 *   y coincidencias directas con datos de la cuenta o del sistema.
 *
 * Dominio puro: sin dependencias de infraestructura (DA-005, DA-006).
 */

export const PASSWORD_POLICY_LIMITS = Object.freeze({
  minLength: 15,
  maxLength: 128,
});

export interface PasswordValidationContext {
  readonly loginIdentifier?: string;
  readonly email?: string;
  readonly firstName?: string;
  readonly lastName?: string;
}

export class PasswordPolicyError extends Error {
  readonly code = "INVALID_INPUT" as const;
  readonly field = "initialPassword" as const;

  constructor(message: string) {
    super(message);
    this.name = "PasswordPolicyError";
  }
}

const COMMON_OR_COMPROMISED_PASSWORDS = new Set<string>([
  "123456789012345",
  "1234567890123456",
  "012345678901234",
  "password1234567",
  "password12345678",
  "passwordpassword",
  "qwertyuiopasdfg",
  "qwerty123456789",
  "letmeinletmein!",
  "welcome12345678",
  "admin1234567890",
  "administrator12",
  "changeme1234567",
  "metallurgicalmes",
  "planta123456789",
  "concentradora12",
  "iloveyou1234567",
  "abc123abc123abc",
  "asdfghjklasdfgh",
]);

const SYSTEM_FORBIDDEN_TERMS = ["metallurgical-mes", "metallurgical_mes"] as const;

const SEQUENTIAL_ALPHABET = "abcdefghijklmnopqrstuvwxyz";
const SEQUENTIAL_DIGITS = "0123456789";

function normalizePasswordForStorage(raw: string): string {
  return raw.normalize("NFC");
}

function isRepeatedCharacter(value: string): boolean {
  const first = value[0];
  return first !== undefined && value.split("").every((char) => char === first);
}

function isRepeatedShortPattern(value: string): boolean {
  const len = value.length;
  for (let period = 2; period <= Math.min(4, Math.floor(len / 3)); period += 1) {
    const pattern = value.slice(0, period);
    let matches = true;
    for (let i = 0; i < len; i += 1) {
      if (value[i] !== pattern[i % period]) {
        matches = false;
        break;
      }
    }
    if (matches) {
      return true;
    }
  }
  return false;
}

function isTrivialSequence(value: string): boolean {
  const lower = value.toLowerCase();
  if (SEQUENTIAL_ALPHABET.includes(lower) || SEQUENTIAL_ALPHABET.split("").reverse().join("").includes(lower)) {
    return true;
  }
  const digitRun = SEQUENTIAL_DIGITS.repeat(3);
  const reverseDigitRun = SEQUENTIAL_DIGITS.split("").reverse().join("").repeat(3);
  return digitRun.includes(lower) || reverseDigitRun.includes(lower);
}

/**
 * Normaliza y valida una contraseña inicial conforme a la política NIST de E4 (D1).
 * Devuelve la contraseña en NFC sin recortar espacios.
 */
export function validateAndNormalizePassword(
  rawPassword: unknown,
  context?: PasswordValidationContext,
): string {
  if (typeof rawPassword !== "string") {
    throw new PasswordPolicyError("La contraseña debe ser una cadena de texto");
  }

  const normalized = normalizePasswordForStorage(rawPassword);

  if (normalized.length < PASSWORD_POLICY_LIMITS.minLength) {
    throw new PasswordPolicyError(
      `La contraseña debe tener al menos ${PASSWORD_POLICY_LIMITS.minLength} caracteres`,
    );
  }

  if (normalized.length > PASSWORD_POLICY_LIMITS.maxLength) {
    throw new PasswordPolicyError(
      `La contraseña no debe exceder ${PASSWORD_POLICY_LIMITS.maxLength} caracteres`,
    );
  }

  // Verificar ausencia de caracteres de control NUL / ASCII control no imprimibles (salvo espacio regular).
  for (let i = 0; i < normalized.length; i += 1) {
    const code = normalized.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) {
      throw new PasswordPolicyError("La contraseña contiene caracteres de control no permitidos");
    }
  }

  const lower = normalized.toLowerCase();

  if (COMMON_OR_COMPROMISED_PASSWORDS.has(lower)) {
    throw new PasswordPolicyError("La contraseña es demasiado común o comprometida");
  }

  if (isRepeatedCharacter(lower) || isRepeatedShortPattern(lower) || isTrivialSequence(lower)) {
    throw new PasswordPolicyError("La contraseña contiene repeticiones o secuencias triviales");
  }

  for (const term of SYSTEM_FORBIDDEN_TERMS) {
    if (lower.includes(term)) {
      throw new PasswordPolicyError("La contraseña no debe coincidir con el identificador del sistema");
    }
  }

  if (context) {
    const contextValues: string[] = [];
    if (context.loginIdentifier) {
      contextValues.push(context.loginIdentifier.trim().toLowerCase());
    }
    if (context.email) {
      const normalizedEmail = context.email.trim().toLowerCase();
      contextValues.push(normalizedEmail);
      const localPart = normalizedEmail.split("@")[0];
      if (localPart && localPart.length >= 4) {
        contextValues.push(localPart);
      }
    }
    if (context.firstName && context.firstName.trim().length >= 4) {
      contextValues.push(context.firstName.trim().toLowerCase());
    }
    if (context.lastName && context.lastName.trim().length >= 4) {
      contextValues.push(context.lastName.trim().toLowerCase());
    }

    for (const term of contextValues) {
      if (term.length > 0 && lower.includes(term)) {
        throw new PasswordPolicyError("La contraseña no debe incluir datos identificativos de la cuenta");
      }
    }
  }

  return normalized;
}
