/**
 * Entidad User: cuenta de usuario del MES.
 *
 * Trazabilidad: RF-001 / CU-001 — contrato de dominio aprobado v1.1 (E1).
 * Reglas: I-02 (rol único oficial), I-03 (alta activa, baja por desactivación).
 *
 * Límites de la entidad (plan §7, E1 punto 4): User no comprueba unicidad
 * global, autoridad del ejecutante, cantidad de administradores, sesiones ni
 * auditoría. Esas reglas se coordinan en aplicación y almacenamiento.
 *
 * Dominio puro: sin dependencias de infraestructura (DA-005, DA-006).
 */
import { isRoleCode, type RoleCode } from "./role";

export const USER_STATUSES = Object.freeze(["ACTIVE", "INACTIVE"] as const);

/** Estado administrativo de la cuenta. El bloqueo temporal no forma parte de este estado. */
export type UserStatus = (typeof USER_STATUSES)[number];

export type UserDomainErrorCode = "INVALID_INPUT" | "INVALID_ROLE";

export class UserDomainError extends Error {
  readonly code: UserDomainErrorCode;
  readonly field: string;

  constructor(code: UserDomainErrorCode, field: string, message: string) {
    super(message);
    this.name = "UserDomainError";
    this.code = code;
    this.field = field;
  }
}

export interface CreateUserProps {
  id: string;
  loginIdentifier: string;
  email: string;
  firstName: string;
  lastName: string;
  role: RoleCode;
}

export interface ReconstituteUserProps extends CreateUserProps {
  status: UserStatus;
}

export interface UpdateUserProfileProps {
  firstName: string;
  lastName: string;
  email: string;
}

// Formato básico: parte local, "@", dominio con al menos un punto; sin espacios.
const BASIC_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function requireText(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new UserDomainError("INVALID_INPUT", field, `${field} es obligatorio`);
  }
  return value;
}

function normalizeId(value: unknown): string {
  // El contrato no define normalización ni representación del ID (pendiente de decisión).
  return requireText(value, "id");
}

function normalizeLoginIdentifier(value: unknown): string {
  return requireText(value, "loginIdentifier").trim().toLowerCase();
}

function normalizeEmail(value: unknown): string {
  const email = requireText(value, "email").trim().toLowerCase();
  if (!BASIC_EMAIL_PATTERN.test(email)) {
    throw new UserDomainError("INVALID_INPUT", "email", "email no tiene un formato válido");
  }
  return email;
}

function normalizePersonName(value: unknown, field: string): string {
  return requireText(value, field).trim();
}

function validateRole(value: unknown): RoleCode {
  if (!isRoleCode(value)) {
    throw new UserDomainError("INVALID_ROLE", "role", "role no pertenece al catálogo oficial");
  }
  return value;
}

function validateStatus(value: unknown): UserStatus {
  if (typeof value !== "string" || !(USER_STATUSES as readonly string[]).includes(value)) {
    throw new UserDomainError("INVALID_INPUT", "status", "status no es un estado válido");
  }
  return value as UserStatus;
}

export class User {
  private readonly _id: string;
  private readonly _loginIdentifier: string;
  private _email: string;
  private _firstName: string;
  private _lastName: string;
  private _role: RoleCode;
  private _status: UserStatus;

  private constructor(props: ReconstituteUserProps) {
    this._id = normalizeId(props.id);
    this._loginIdentifier = normalizeLoginIdentifier(props.loginIdentifier);
    this._email = normalizeEmail(props.email);
    this._firstName = normalizePersonName(props.firstName, "firstName");
    this._lastName = normalizePersonName(props.lastName, "lastName");
    this._role = validateRole(props.role);
    this._status = validateStatus(props.status);
  }

  /** Crea una cuenta nueva, siempre en estado ACTIVE (RF-001, I-03). */
  static create(props: CreateUserProps): User {
    return new User({
      id: props.id,
      loginIdentifier: props.loginIdentifier,
      email: props.email,
      firstName: props.firstName,
      lastName: props.lastName,
      role: props.role,
      status: "ACTIVE",
    });
  }

  /** Reconstruye una cuenta persistida respetando su estado original; nunca la reactiva. */
  static reconstitute(props: ReconstituteUserProps): User {
    return new User({
      id: props.id,
      loginIdentifier: props.loginIdentifier,
      email: props.email,
      firstName: props.firstName,
      lastName: props.lastName,
      role: props.role,
      status: props.status,
    });
  }

  get id(): string {
    return this._id;
  }

  get loginIdentifier(): string {
    return this._loginIdentifier;
  }

  get email(): string {
    return this._email;
  }

  get firstName(): string {
    return this._firstName;
  }

  get lastName(): string {
    return this._lastName;
  }

  get role(): RoleCode {
    return this._role;
  }

  get status(): UserStatus {
    return this._status;
  }

  /**
   * Modifica nombres, apellidos y correo (CU-001 paso 5).
   * No altera ID, identificador de acceso, rol ni estado. Valida todo antes
   * de mutar, de modo que un rechazo conserva el perfil vigente.
   */
  updateProfile(props: UpdateUserProfileProps): void {
    const firstName = normalizePersonName(props.firstName, "firstName");
    const lastName = normalizePersonName(props.lastName, "lastName");
    const email = normalizeEmail(props.email);

    this._firstName = firstName;
    this._lastName = lastName;
    this._email = email;
  }

  /** Sustituye el rol vigente por otro rol oficial (RF-001, I-02, I-06). */
  changeRole(role: RoleCode): void {
    this._role = validateRole(role);
  }

  /** Desactiva la cuenta sin eliminarla (RF-001, CU-001 E4, I-03). */
  deactivate(): void {
    this._status = "INACTIVE";
  }
}
