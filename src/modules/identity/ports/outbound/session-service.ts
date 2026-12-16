/**
 * Puerto de salida para emisión e invalidación de sesiones en el servidor.
 *
 * Trazabilidad: RF-001 / CU-001 (I-08), RF-002 / CU-002; DA-005, DA-006;
 * IDENTITY_ACCESS_DESIGN.md v0.3 §7, §9 y §9.1; IDENTITY_IMPLEMENTATION_PLAN.md §8.
 *
 * En E3.3 añade únicamente `createSession`. La resolución y verificación de
 * sesiones activas y `Logout` corresponden a E3.5.
 */
export interface CreateSessionInput {
  readonly userId: string;
  readonly issuedAt: Date;
}

/**
 * `sessionId` es un identificador secreto de sesión gestionado en servidor;
 * nunca debe tratarse como dato público, registrarse en auditoría ni exponerse
 * en DTOs de usuario.
 */
export interface CreatedSession {
  readonly sessionId: string;
}

export interface SessionService {
  createSession(input: CreateSessionInput): Promise<CreatedSession>;
  revokeAllForUser(userId: string): Promise<void>;
}
