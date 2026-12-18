import type { PrismaClient } from "@prisma/client";
import { getActivePrismaClient } from "@/infrastructure/database/prisma-transaction-context";
import type { LockoutState } from "@/modules/identity/domain/lockout-policy";
import type { LockoutStateRepository } from "@/modules/identity/ports/outbound/repositories/lockout-state-repository";

/**
 * Adaptador PostgreSQL/Prisma de `LockoutStateRepository` (DA-003, DA-006, E5).
 * Sin operaciones de borrado físico.
 */
export class PrismaLockoutStateRepository implements LockoutStateRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByUserId(userId: string): Promise<LockoutState | null> {
    const db = getActivePrismaClient(this.prisma);
    const record = await db.userLockoutState.findUnique({
      where: { userId },
      select: {
        failedAttempts: true,
        lockedUntil: true,
      },
    });

    if (!record) {
      return null;
    }

    const lockedUntilMs = record.lockedUntil === null ? null : record.lockedUntil.getTime();
    return Object.freeze({
      failedAttempts: record.failedAttempts,
      get lockedUntil(): Date | null {
        return lockedUntilMs === null ? null : new Date(lockedUntilMs);
      },
    });
  }

  async save(userId: string, state: LockoutState): Promise<void> {
    const db = getActivePrismaClient(this.prisma);
    const lockedUntil = state.lockedUntil === null ? null : new Date(state.lockedUntil.getTime());

    await db.userLockoutState.upsert({
      where: { userId },
      create: {
        userId,
        failedAttempts: state.failedAttempts,
        lockedUntil,
      },
      update: {
        failedAttempts: state.failedAttempts,
        lockedUntil,
      },
    });
  }
}
