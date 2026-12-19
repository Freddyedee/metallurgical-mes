/**
 * DTO personal de solo lectura para el perfil del usuario autenticado (E6-D20, E6-D45).
 *
 * Lista permitida explícita: no expone entidad completa, identificadores internos
 * de sesión, credenciales, hashes, sales, contadores ni estado interno de bloqueo.
 */
import { getRoleName, type RoleCode } from "../../domain/role";
import type { User, UserStatus } from "../../domain/user";

export interface OwnProfileDto {
  readonly firstName: string;
  readonly lastName: string;
  readonly loginIdentifier: string;
  readonly email: string;
  readonly roleCode: RoleCode;
  readonly roleName: string;
  readonly status: UserStatus;
}

export function toOwnProfileDto(user: User): OwnProfileDto {
  return Object.freeze({
    firstName: user.firstName,
    lastName: user.lastName,
    loginIdentifier: user.loginIdentifier,
    email: user.email,
    roleCode: user.role,
    roleName: getRoleName(user.role),
    status: user.status,
  });
}
