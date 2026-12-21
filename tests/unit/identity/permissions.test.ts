/**
 * Pruebas unitarias puras de la política RBAC (E2).
 *
 * Trazabilidad: RF-001 / CU-001, RF-002 / CU-002, RF-006 (corte mínimo);
 * DA-007, DA-008; IDENTITY_ACCESS_DESIGN.md v0.3 §3 y §11.1;
 * IDENTITY_IMPLEMENTATION_PLAN.md §4.3 y §11.1.
 * T-ID (nivel U): T-ID-11 (parcial: matriz), T-ID-12, T-ID-30, T-ID-44.
 *
 * Fuera de alcance (E3): sesión vigente, contexto confiable, regla de sesión
 * propia / "otro usuario", anti-lockout y auditoría de denegaciones.
 */
import { describe, expect, it } from "vitest";

import {
  PERMISSIONS,
  ROLE_PERMISSIONS,
  isAuthorized,
  isPermission,
  type AuthorizationActor,
  type Permission,
} from "@/modules/identity/domain/permissions";
import { ROLE_CODES, type RoleCode } from "@/modules/identity/domain/role";
import type { UserStatus } from "@/modules/identity/domain/user";

const ADMINISTRATIVE_PERMISSIONS: readonly Permission[] = [
  "identity.users.list",
  "identity.users.read",
  "identity.users.create",
  "identity.users.update",
  "identity.users.changeRole",
  "identity.users.deactivate",
  "identity.users.unlock",
  "identity.users.revokeSessions",
  "security.policy.read",
  "security.policy.update",
];

const NON_ADMIN_ROLES = ROLE_CODES.filter((role) => role !== "SYSTEM_ADMIN");

function actor(role: RoleCode, status: UserStatus = "ACTIVE"): AuthorizationActor {
  return { role, status };
}

function untrusted(value: unknown): never {
  return value as never;
}

describe("Catálogo de permisos (E2-A §3.1–§3.2)", () => {
  // WP-0.3: antes `toEqual` exacto con 11 códigos (transitorio de M 0.1). El catálogo
  // ampliado (57) se verifica en rbac-matrix.test.ts; aquí se exige que los 11 se
  // conserven verbatim y en su orden original.
  it("conserva verbatim los once permisos aprobados para E2", () => {
    expect(PERMISSIONS.slice(0, 11)).toEqual([...ADMINISTRATIVE_PERMISSIONS, "session.logout"]);
  });

  it("no incluye identity.roles.read ni identity.users.activate (P-04 diferido) (T-ID-44)", () => {
    expect(isPermission("identity.roles.read")).toBe(false);
    expect(isPermission("identity.users.activate")).toBe(false);
  });

  it("valida permisos en tiempo de ejecución y rechaza valores desconocidos o malformados", () => {
    for (const permission of PERMISSIONS) {
      expect(isPermission(permission)).toBe(true);
    }
    for (const value of ["", "IDENTITY.USERS.LIST", "identity.users.*", "identity.users.delete", null, undefined, 1, {}, ["session.logout"]]) {
      expect(isPermission(value)).toBe(false);
    }
  });

  it("separa listar y consultar usuarios como permisos independientes (T-ID-44)", () => {
    expect(isPermission("identity.users.list")).toBe(true);
    expect(isPermission("identity.users.read")).toBe(true);
    expect(isPermission("identity.users.list/read")).toBe(false);
  });
});

describe("Matriz RBAC (E2-A §3.3, DA-007/008)", () => {
  it("tiene exactamente una entrada por cada uno de los ocho roles oficiales", () => {
    expect(Object.keys(ROLE_PERMISSIONS).sort()).toEqual([...ROLE_CODES].sort());
  });

  // WP-0.3: antes iteraba todo PERMISSIONS (equivalente a [...PERMISSIONS] en M 0.1).
  it("concede a SYSTEM_ADMIN todas las operaciones administrativas y session.logout", () => {
    for (const permission of [...ADMINISTRATIVE_PERMISSIONS, "session.logout"] as const) {
      expect(isAuthorized(actor("SYSTEM_ADMIN"), permission)).toBe(true);
    }
  });

  // WP-0.3: antes `toEqual(["session.logout"])` (transitorio de M 0.1). La matriz exacta
  // por rol se verifica en rbac-matrix.test.ts; las negativas administrativas se mantienen.
  it.each(NON_ADMIN_ROLES)("concede a %s session.logout y ningún permiso administrativo (T-ID-11)", (role) => {
    expect(ROLE_PERMISSIONS[role]).toContain("session.logout");
    expect(
      (ROLE_PERMISSIONS[role] as readonly Permission[]).filter(
        (permission) => permission.startsWith("identity.") || permission.startsWith("security."),
      ),
    ).toEqual([]);
    expect(isAuthorized(actor(role), "session.logout")).toBe(true);
    for (const permission of ADMINISTRATIVE_PERMISSIONS) {
      expect(isAuthorized(actor(role), permission)).toBe(false);
    }
  });

  it("session.logout está disponible para los ocho roles; ningún otro permiso de sesión existe", () => {
    for (const role of ROLE_CODES) {
      expect(isAuthorized(actor(role), "session.logout")).toBe(true);
    }
    expect(PERMISSIONS.filter((permission) => permission.startsWith("session."))).toEqual(["session.logout"]);
  });

  it("consultar y modificar la política de seguridad son permisos separados y exclusivos de SYSTEM_ADMIN", () => {
    expect(isAuthorized(actor("SYSTEM_ADMIN"), "security.policy.read")).toBe(true);
    expect(isAuthorized(actor("SYSTEM_ADMIN"), "security.policy.update")).toBe(true);
    expect(isAuthorized(actor("OPERATIONS_MANAGER"), "security.policy.read")).toBe(false);
    expect(isAuthorized(actor("OPERATIONS_MANAGER"), "security.policy.update")).toBe(false);
  });

  it("no otorga a SYSTEM_ADMIN permisos transaccionales metalúrgicos (I-05, T-ID-12)", () => {
    for (const operation of [
      "reception.weighing.register",
      "laboratory.assay.certify",
      "operations.exception.approve",
      "commercial.dispatch.execute",
    ]) {
      expect(isAuthorized(actor("SYSTEM_ADMIN"), untrusted(operation))).toBe(false);
    }
  });
});

describe("Denegación por defecto en la evaluación de autorización (I-12, T-ID-30)", () => {
  it("deniega permisos desconocidos o malformados para cualquier rol", () => {
    for (const role of ROLE_CODES) {
      for (const value of ["identity.roles.read", "identity.users.activate", "", null, undefined, 42]) {
        expect(isAuthorized(actor(role), untrusted(value))).toBe(false);
      }
    }
  });

  it("deniega roles desconocidos, manipulados o múltiples", () => {
    for (const role of ["SUPER_ADMIN", "system_admin", "", null, undefined, ["SYSTEM_ADMIN"], "__proto__", "constructor"]) {
      expect(isAuthorized(untrusted({ role, status: "ACTIVE" }), "session.logout")).toBe(false);
      expect(isAuthorized(untrusted({ role, status: "ACTIVE" }), "identity.users.list")).toBe(false);
    }
  });

  it.each(ROLE_CODES)("deniega cualquier permiso cuando la cuenta %s está INACTIVE", (role) => {
    for (const permission of PERMISSIONS) {
      expect(isAuthorized(actor(role, "INACTIVE"), permission)).toBe(false);
    }
  });

  it("deniega estados desconocidos y actores ausentes o malformados", () => {
    for (const status of ["LOCKED", "active", "", null, undefined]) {
      expect(isAuthorized(untrusted({ role: "SYSTEM_ADMIN", status }), "identity.users.list")).toBe(false);
    }
    for (const value of [null, undefined, "SYSTEM_ADMIN", 0, {}]) {
      expect(isAuthorized(untrusted(value), "session.logout")).toBe(false);
    }
  });
});

describe("Inmutabilidad en tiempo de ejecución del catálogo y la matriz", () => {
  it("el catálogo de permisos está congelado", () => {
    expect(Object.isFrozen(PERMISSIONS)).toBe(true);
    const mutableView = PERMISSIONS as unknown as string[];
    expect(() => mutableView.push("identity.roles.read")).toThrow(TypeError);
    expect(isPermission("identity.roles.read")).toBe(false);
  });

  it("la matriz y cada lista de permisos están congeladas", () => {
    expect(Object.isFrozen(ROLE_PERMISSIONS)).toBe(true);
    for (const role of ROLE_CODES) {
      expect(Object.isFrozen(ROLE_PERMISSIONS[role])).toBe(true);
    }

    const mutableMatrix = ROLE_PERMISSIONS as unknown as Record<string, string[]>;
    expect(() => {
      mutableMatrix.PLANT_OPERATOR = ["identity.users.create"];
    }).toThrow(TypeError);
    expect(() => mutableMatrix.METALLURGIST.push("security.policy.update")).toThrow(TypeError);
    expect(() => {
      mutableMatrix.GUEST = ["session.logout"];
    }).toThrow(TypeError);

    expect(isAuthorized(actor("PLANT_OPERATOR"), "identity.users.create")).toBe(false);
    expect(isAuthorized(actor("METALLURGIST"), "security.policy.update")).toBe(false);
  });
});
