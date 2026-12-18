/**
 * Puerto de salida de persistencia para la entidad User.
 *
 * Trazabilidad: RF-001 / CU-001 (I-01, I-03); DA-005, DA-006;
 * IDENTITY_ACCESS_DESIGN.md v0.3 §9; IDENTITY_IMPLEMENTATION_PLAN.md §8.
 *
 * No expone operaciones de borrado físico (RF-001, CU-001 E4, I-03).
 * La garantía real de unicidad bajo concurrencia corresponde al adaptador
 * de almacenamiento (E5).
 */
import type { RoleCode } from "../../../domain/role";
import type { User } from "../../../domain/user";

export type UniqueUserField = "loginIdentifier" | "email";

/** Error emitido por el almacenamiento al detectar una colisión de unicidad. */
export class DuplicateUserError extends Error {
  readonly field: UniqueUserField;

  constructor(field: UniqueUserField, message: string) {
    super(message);
    this.name = "DuplicateUserError";
    this.field = field;
  }
}

export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByIdForUpdate(id: string): Promise<User | null>;
  findByLoginIdentifier(loginIdentifier: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  listAll(): Promise<readonly User[]>;
  countActiveByRole(role: RoleCode): Promise<number>;
  countActiveByRoleForUpdate(role: RoleCode): Promise<number>;
  save(user: User): Promise<void>;
}
