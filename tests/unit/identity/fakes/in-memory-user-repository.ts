import type { RoleCode } from "@/modules/identity/domain/role";
import { User, type ReconstituteUserProps } from "@/modules/identity/domain/user";
import {
  DuplicateUserError,
  type UserRepository,
} from "@/modules/identity/ports/outbound/repositories/user-repository";

function toSnapshot(user: User): ReconstituteUserProps {
  return Object.freeze({
    id: user.id,
    loginIdentifier: user.loginIdentifier,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    status: user.status,
  });
}

export class InMemoryUserRepository implements UserRepository {
  private readonly records = new Map<string, ReconstituteUserProps>();
  private readonly saveCalls: string[] = [];

  seed(user: User): void {
    this.persistSnapshot(toSnapshot(user));
  }

  get savedUserIds(): readonly string[] {
    return Object.freeze([...this.saveCalls]);
  }

  async findById(id: string): Promise<User | null> {
    const snapshot = this.records.get(id);
    return snapshot === undefined ? null : User.reconstitute(snapshot);
  }

  async findByIdForUpdate(id: string): Promise<User | null> {
    return this.findById(id);
  }

  async findByLoginIdentifier(loginIdentifier: string): Promise<User | null> {
    const normalized = loginIdentifier.trim().toLowerCase();
    for (const snapshot of this.records.values()) {
      if (snapshot.loginIdentifier === normalized) {
        return User.reconstitute(snapshot);
      }
    }
    return null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const normalized = email.trim().toLowerCase();
    for (const snapshot of this.records.values()) {
      if (snapshot.email === normalized) {
        return User.reconstitute(snapshot);
      }
    }
    return null;
  }

  async listAll(): Promise<readonly User[]> {
    return [...this.records.values()].map((snapshot) => User.reconstitute(snapshot));
  }

  async countActiveByRole(role: RoleCode): Promise<number> {
    let count = 0;
    for (const snapshot of this.records.values()) {
      if (snapshot.status === "ACTIVE" && snapshot.role === role) {
        count += 1;
      }
    }
    return count;
  }

  async countActiveByRoleForUpdate(role: RoleCode): Promise<number> {
    return this.countActiveByRole(role);
  }

  async save(user: User): Promise<void> {
    this.saveCalls.push(user.id);
    this.persistSnapshot(toSnapshot(user));
  }

  private persistSnapshot(snapshot: ReconstituteUserProps): void {
    for (const existing of this.records.values()) {
      if (existing.id === snapshot.id) {
        continue;
      }
      if (existing.loginIdentifier === snapshot.loginIdentifier) {
        throw new DuplicateUserError("loginIdentifier", "El identificador de acceso ya existe");
      }
      if (existing.email === snapshot.email) {
        throw new DuplicateUserError("email", "El correo electrónico ya existe");
      }
    }
    this.records.set(snapshot.id, snapshot);
  }
}
