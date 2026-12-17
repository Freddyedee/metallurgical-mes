/**
 * Puerto de salida para emisión, resolución e invalidación de sesiones en el servidor.
 *
 * Trazabilidad: RF-001 / CU-001 (I-08), RF-002 / CU-002 (I-12, I-13);
 * P-06 aprobado en E2-A; DA-005, DA-006;
 * IDENTITY_ACCESS_DESIGN.md v0.3 §3.4, §7, §9 y §9.1;
 * IDENTITY_IMPLEMENTATION_PLAN.md §8.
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

/** Vínculo mínimo resuelto para una sesión vigente en servidor (sin reexponer el secreto `sessionId`). */
export interface ActiveSession {
  readonly userId: string;
}

export interface SessionService {
  createSession(input: CreateSessionInput): Promise<CreatedSession>;
  resolveSession(sessionId: string): Promise<ActiveSession | null>;
  revokeSession(sessionId: string): Promise<void>;
  revokeAllForUser(userId: string): Promise<void>;
}
