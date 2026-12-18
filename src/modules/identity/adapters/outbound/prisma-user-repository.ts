import { Prisma, type PrismaClient } from "@prisma/client";
import { getActivePrismaClient } from "@/infrastructure/database/prisma-transaction-context";
import type { RoleCode } from "@/modules/identity/domain/role";
import { User, type UserStatus } from "@/modules/identity/domain/user";
import {
  DuplicateUserError,
  type UserRepository,
} from "@/modules/identity/ports/outbound/repositories/user-repository";

interface UserRow {
  id: string;
  login_identifier: string;
  email: string;
  first_name: string;
  last_name: string;
  role_code: string;
  status: string;
}

function toDomainUser(record: {
  id: string;
  loginIdentifier: string;
  email: string;
  firstName: string;
  lastName: string;
  roleCode: string;
  status: string;
}): User {
  return User.reconstitute({
    id: record.id,
    loginIdentifier: record.loginIdentifier,
    email: record.email,
    firstName: record.firstName,
    lastName: record.lastName,
    role: record.roleCode as RoleCode,
    status: record.status as UserStatus,
  });
}

function toDomainUserFromRaw(row: UserRow): User {
  return User.reconstitute({
    id: row.id,
    loginIdentifier: row.login_identifier,
    email: row.email,
    firstName: row.first_name,
    lastName: row.last_name,
    role: row.role_code as RoleCode,
    status: row.status as UserStatus,
  });
}

function mapUniqueConstraintError(error: unknown): DuplicateUserError | null {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") {
    return null;
  }

  const target = Array.isArray(error.meta?.target)
    ? error.meta.target.join(",")
    : String(error.meta?.target ?? "");

  if (target.includes("email")) {
    return new DuplicateUserError("email", "El correo electrónico ya existe");
  }
  return new DuplicateUserError("loginIdentifier", "El identificador de acceso ya existe");
}

/**
 * Adaptador PostgreSQL/Prisma de `UserRepository` (DA-003, DA-006, E4 D3).
 *
 * - Operaciones ordinarias mediante Prisma Client.
 * - Bloqueos explícitos `SELECT ... FOR UPDATE` parametrizados mediante `$queryRaw`
 *   para serializar `Login`, revocación, actualización de perfil y protección del
 *   último `SYSTEM_ADMIN` activo (E4 D3 / C-E4-04).
 * - Sin operaciones de borrado físico (RF-001, I-03).
 */
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<User | null> {
    const db = getActivePrismaClient(this.prisma);
    const record = await db.user.findUnique({ where: { id } });
    return record ? toDomainUser(record) : null;
  }

  async findByIdForUpdate(id: string): Promise<User | null> {
    const db = getActivePrismaClient(this.prisma);
    const rows = await db.$queryRaw<UserRow[]>(
      Prisma.sql`
        SELECT id, login_identifier, email, first_name, last_name, role_code, status
        FROM identity.users
        WHERE id = ${id}
        FOR UPDATE
      `,
    );
    const row = rows[0];
    return row ? toDomainUserFromRaw(row) : null;
  }

  async findByLoginIdentifier(loginIdentifier: string): Promise<User | null> {
    const db = getActivePrismaClient(this.prisma);
    const normalized = loginIdentifier.trim().toLowerCase();
    const record = await db.user.findUnique({ where: { loginIdentifier: normalized } });
    return record ? toDomainUser(record) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const db = getActivePrismaClient(this.prisma);
    const normalized = email.trim().toLowerCase();
    const record = await db.user.findUnique({ where: { email: normalized } });
    return record ? toDomainUser(record) : null;
  }

  async listAll(): Promise<readonly User[]> {
    const db = getActivePrismaClient(this.prisma);
    const records = await db.user.findMany({ orderBy: { id: "asc" } });
    return records.map(toDomainUser);
  }

  async countActiveByRole(role: RoleCode): Promise<number> {
    const db = getActivePrismaClient(this.prisma);
    return db.user.count({
      where: {
        roleCode: role,
        status: "ACTIVE",
      },
    });
  }

  async countActiveByRoleForUpdate(role: RoleCode): Promise<number> {
    const db = getActivePrismaClient(this.prisma);
    // Orden determinista por `id` para prevenir deadlocks ante operaciones concurrentes (E4 D3).
    const rows = await db.$queryRaw<{ id: string }[]>(
      Prisma.sql`
        SELECT id
        FROM identity.users
        WHERE role_code = ${role} AND status = 'ACTIVE'
        ORDER BY id
        FOR UPDATE
      `,
    );
    return rows.length;
  }

  async save(user: User): Promise<void> {
    const db = getActivePrismaClient(this.prisma);
    try {
      await db.user.upsert({
        where: { id: user.id },
        create: {
          id: user.id,
          loginIdentifier: user.loginIdentifier,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          roleCode: user.role,
          status: user.status,
        },
        update: {
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          roleCode: user.role,
          status: user.status,
        },
      });
    } catch (error) {
      const duplicateError = mapUniqueConstraintError(error);
      if (duplicateError) {
        throw duplicateError;
      }
      throw error;
    }
  }
}
