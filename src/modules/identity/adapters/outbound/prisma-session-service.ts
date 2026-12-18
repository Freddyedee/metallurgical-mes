import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { PrismaClient } from "@prisma/client";
import { getActivePrismaClient } from "@/infrastructure/database/prisma-transaction-context";
import type { Clock } from "@/modules/identity/ports/outbound/clock";
import type {
  ActiveSession,
  CreatedSession,
  CreateSessionInput,
  SessionService,
} from "@/modules/identity/ports/outbound/session-service";

/** Vigencia absoluta fija de 8 horas conforme a E4 (D2 / P-08). */
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

export function hashSessionToken(sessionId: string): string {
  return createHash("sha256").update(sessionId, "utf8").digest("hex");
}

/**
 * Adaptador PostgreSQL/Prisma de `SessionService` (E4 D2 / P-08).
 *
 * - Emite token opaco de 32 bytes (`base64url`, 256 bits de entropía).
 * - Almacena exclusivamente `SHA-256(sessionId)` en `identity.user_sessions.token_hash`.
 * - Aplica expiración absoluta de 8 horas desde `issuedAt`.
 * - La revocación (`revokeSession`, `revokeAllForUser`) tiene efecto inmediato en servidor.
 */
export class PrismaSessionService implements SessionService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly clock: Clock,
  ) {}

  async createSession(input: CreateSessionInput): Promise<CreatedSession> {
    const db = getActivePrismaClient(this.prisma);
    const sessionId = randomBytes(32).toString("base64url");
    const tokenHash = hashSessionToken(sessionId);
    const issuedAt = new Date(input.issuedAt.getTime());
    const expiresAt = new Date(issuedAt.getTime() + SESSION_TTL_MS);

    await db.userSession.create({
      data: {
        id: randomUUID(),
        userId: input.userId,
        tokenHash,
        issuedAt,
        expiresAt,
        revokedAt: null,
      },
    });

    return { sessionId };
  }

  async resolveSession(sessionId: string): Promise<ActiveSession | null> {
    if (typeof sessionId !== "string" || sessionId.length === 0) {
      return null;
    }

    const db = getActivePrismaClient(this.prisma);
    const tokenHash = hashSessionToken(sessionId);
    const now = this.clock.now();

    const record = await db.userSession.findUnique({
      where: { tokenHash },
      select: {
        userId: true,
        expiresAt: true,
        revokedAt: true,
      },
    });

    if (!record || record.revokedAt !== null || record.expiresAt.getTime() <= now.getTime()) {
      return null;
    }

    return { userId: record.userId };
  }

  async revokeSession(sessionId: string): Promise<void> {
    if (typeof sessionId !== "string" || sessionId.length === 0) {
      return;
    }

    const db = getActivePrismaClient(this.prisma);
    const tokenHash = hashSessionToken(sessionId);
    const now = this.clock.now();

    await db.userSession.updateMany({
      where: {
        tokenHash,
        revokedAt: null,
      },
      data: {
        revokedAt: now,
      },
    });
  }

  async revokeAllForUser(userId: string): Promise<void> {
    const db = getActivePrismaClient(this.prisma);
    const now = this.clock.now();

    await db.userSession.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: now,
      },
    });
  }
}
