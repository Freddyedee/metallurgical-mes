import { createLockoutState, type LockoutState } from "@/modules/identity/domain/lockout-policy";
import type { LockoutStateRepository } from "@/modules/identity/ports/outbound/repositories/lockout-state-repository";

export class InMemoryLockoutStateRepository implements LockoutStateRepository {
  private readonly states = new Map<string, LockoutState>();
  private readonly saveCalls: string[] = [];

  seed(userId: string, state: LockoutState): void {
    this.states.set(userId, createLockoutState(state));
  }

  get savedUserIds(): readonly string[] {
    return Object.freeze([...this.saveCalls]);
  }

  async findByUserId(userId: string): Promise<LockoutState | null> {
    const stored = this.states.get(userId);
    return stored === undefined ? null : createLockoutState(stored);
  }

  async save(userId: string, state: LockoutState): Promise<void> {
    this.saveCalls.push(userId);
    this.states.set(userId, createLockoutState(state));
  }
}
