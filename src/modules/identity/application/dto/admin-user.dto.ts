/**
 * DTO administrativo de usuario.
 *
 * Trazabilidad: RF-001 / CU-001; IDENTITY_ACCESS_DESIGN.md v0.3 §3.3 y §9.1;
 * IDENTITY_IMPLEMENTATION_PLAN.md §8.1 y §8.2.
 *
 * Uso exclusivo para flujos administrativos autorizados de Identity.
 * Los perfiles generales de trabajadores en módulos futuros no deben exponer
 * el campo `role`. No incluye secretos, hashes ni tokens.
 */
import type { RoleCode } from "../../domain/role";
import type { User, UserStatus } from "../../domain/user";

export interface AdminUserDto {
  readonly id: string;
  readonly loginIdentifier: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly role: RoleCode;
  readonly status: UserStatus;
}

export function toAdminUserDto(user: User): AdminUserDto {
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
