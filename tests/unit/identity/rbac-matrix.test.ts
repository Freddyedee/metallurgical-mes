/**
 * Invariantes de la matriz RBAC congelada (Sprint 0 v2, WP-0.3).
 *
 * Trazabilidad: RF-001 (ACT-09 sin permisos transaccionales), RF-002 (matriz de
 * 8 roles), RF-006 (parámetros segregados), RF-007 (auditoría segregada);
 * RN-32 (sin herencia jerárquica); DA-007, DA-008; Anexo B del plan Sprint 0 v2;
 * docs/management/sprint-0-verification.md V6 y acuerdo técnico 5.
 *
 * La tabla `ANNEX_B` transcribe fila por fila el Anexo B (más las filas de M 0.1)
 * y actúa como instantánea explícita: cualquier cambio en `ROLE_PERMISSIONS`
 * que no se refleje aquí y en el documento hace fallar la suite.
 */
import { describe, expect, it } from "vitest";

import {
  PERMISSIONS,
  ROLE_PERMISSIONS,
  isAuthorized,
  type Permission,
} from "@/modules/identity/domain/permissions";
import { ROLE_CODES, type RoleCode } from "@/modules/identity/domain/role";

/** Mapeo ACT-xx → RoleCode vigente (V6). */
const ACT = {
  "01": "WEIGHBRIDGE_OPERATOR",
  "02": "LAB_CHEMIST",
  "04": "PLANT_OPERATOR",
  "05": "QUALITY_ANALYST",
  "06": "METALLURGIST",
  "07": "OPERATIONS_MANAGER",
  "08": "COMMERCIAL_OFFICER",
  "09": "SYSTEM_ADMIN",
} as const satisfies Record<string, RoleCode>;

type Act = keyof typeof ACT;
const ALL_ACTS = Object.keys(ACT) as Act[];

const LEGACY_M01: readonly Permission[] = [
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
  "session.logout",
];

/** Filas de M 0.1 (11) seguidas de las 46 filas del Anexo B, en el mismo orden. */
const ANNEX_B: ReadonlyArray<readonly [Permission, readonly Act[]]> = [
  // M 0.1
  ["identity.users.list", ["09"]],
  ["identity.users.read", ["09"]],
  ["identity.users.create", ["09"]],
  ["identity.users.update", ["09"]],
  ["identity.users.changeRole", ["09"]],
  ["identity.users.deactivate", ["09"]],
  ["identity.users.unlock", ["09"]],
  ["identity.users.revokeSessions", ["09"]],
  ["security.policy.read", ["09"]],
  ["security.policy.update", ["09"]],
  ["session.logout", ALL_ACTS],
  // Anexo B
  ["master_data.suppliers_fleet.manage", ["09"]],
  ["master_data.chemistry.manage", ["09"]],
  ["master_data.infrastructure.manage", ["09"]],
  ["master_data.catalog.view", ["07", "09"]],
  ["configuration.operational_params.manage", ["07"]],
  ["configuration.operational_params.view", ["06", "07", "09"]],
  ["integration.webhooks.manage", ["09"]],
  ["integration.events.view", ["07", "09"]],
  ["integration.events.resend", ["09"]],
  ["audit.logs.view_all", ["07"]],
  ["audit.logs.view_security_master", ["09"]],
  ["audit.logs.view_operations", ["06"]],
  ["audit.logs.export", ["06", "07", "09"]],
  ["reception.contracts.manage", ["08"]],
  ["reception.weighing.register", ["01"]],
  ["reception.lab.certify", ["02"]],
  ["reception.stockpiles.stack", ["04", "06"]],
  ["reception.blending.manage", ["06"]],
  ["reception.feed.record", ["04"]],
  ["reception.blending.override", ["07"]],
  ["reception.records.view", ["01", "02", "04", "06", "07", "08"]],
  ["operations.recipes.manage", ["06"]],
  ["operations.shifts.manage", ["04"]],
  ["operations.shifts.close_supplementary", ["06"]],
  ["operations.bihorary.record", ["04"]],
  ["operations.concentrate.record", ["04"]],
  ["operations.records.adjust", ["06"]],
  ["operations.quality.certify", ["05"]],
  ["operations.quality.request_reassay", ["06"]],
  ["operations.alerts.manage", ["04", "06"]],
  ["operations.records.view", ["04", "05", "06", "07"]],
  ["balance.holdup.certify", ["06"]],
  ["balance.preclose.execute", ["06"]],
  ["balance.calculate.execute", ["06"]],
  ["balance.reconcile.execute", ["06"]],
  ["balance.investigation.manage", ["06"]],
  ["balance.approve.decide", ["07"]],
  ["balance.records.view", ["06", "07"]],
  ["commercial.quality.certify", ["05"]],
  ["commercial.contracts.manage", ["08"]],
  ["commercial.blending.manage", ["08"]],
  ["commercial.dispatch.confirm", ["08"]],
  ["commercial.valuation.emit", ["08"]],
  ["commercial.records.view", ["05", "06", "07", "08"]],
  ["reports.kpi.view", ["06", "07", "08"]],
  ["reports.export", ["06", "07", "08"]],
];

/** Cantidad esperada de permisos por rol, derivada manualmente del Anexo B. */
const EXPECTED_COUNTS: Readonly<Record<RoleCode, number>> = {
  SYSTEM_ADMIN: 21,
  OPERATIONS_MANAGER: 15,
  METALLURGIST: 22,
  COMMERCIAL_OFFICER: 10,
  LAB_CHEMIST: 3,
  QUALITY_ANALYST: 5,
  WEIGHBRIDGE_OPERATOR: 3,
  PLANT_OPERATOR: 9,
};

const BUSINESS_PREFIXES = ["reception.", "operations.", "balance.", "commercial."] as const;

function granted(role: RoleCode): readonly Permission[] {
  return ROLE_PERMISSIONS[role];
}

function expectedMatrix(): Record<RoleCode, Permission[]> {
  const matrix = Object.fromEntries(ROLE_CODES.map((role) => [role, [] as Permission[]])) as Record<
    RoleCode,
    Permission[]
  >;
  for (const [permission, acts] of ANNEX_B) {
    for (const act of acts) {
      matrix[ACT[act]].push(permission);
    }
  }
  return matrix;
}

describe("WP-0.3 a) Catálogo congelado de permisos", () => {
  it("contiene exactamente 57 códigos únicos", () => {
    expect(PERMISSIONS).toHaveLength(57);
    expect(new Set(PERMISSIONS).size).toBe(57);
  });

  it("preserva verbatim y en orden los 11 códigos legados de M 0.1 (V6)", () => {
    expect(PERMISSIONS.slice(0, 11)).toEqual(LEGACY_M01);
  });

  it("agrega exactamente los 46 permisos del Anexo B, sin colisión con los legados", () => {
    const added = PERMISSIONS.slice(11);
    expect(added).toHaveLength(46);
    expect(added).toEqual(ANNEX_B.slice(11).map(([permission]) => permission));
    for (const permission of added) {
      expect(LEGACY_M01).not.toContain(permission);
      expect(permission.startsWith("identity.")).toBe(false);
      expect(permission.startsWith("security.")).toBe(false);
      expect(permission.startsWith("session.")).toBe(false);
    }
    expect(PERMISSIONS.filter((permission) => permission.startsWith("security.policy."))).toEqual([
      "security.policy.read",
      "security.policy.update",
    ]);
  });

  it("sigue la convención <modulo>.<recurso>.<accion> en los códigos nuevos", () => {
    for (const permission of PERMISSIONS.slice(11)) {
      expect(permission).toMatch(/^[a-z_]+\.[a-z_]+(\.[a-z_]+)?$/);
    }
  });

  it("ningún permiso queda huérfano: cada código tiene al menos un rol", () => {
    for (const permission of PERMISSIONS) {
      const holders = ROLE_CODES.filter((role) => granted(role).includes(permission));
      expect(holders.length, permission).toBeGreaterThan(0);
    }
  });

  it("cada rol solo recibe códigos del catálogo y sin duplicados", () => {
    for (const role of ROLE_CODES) {
      const list = granted(role);
      expect(new Set(list).size, role).toBe(list.length);
      for (const permission of list) {
        expect(PERMISSIONS).toContain(permission);
      }
    }
  });
});

describe("WP-0.3 b) session.logout universal", () => {
  it.each(ROLE_CODES)("%s posee session.logout", (role) => {
    expect(granted(role)).toContain("session.logout");
    expect(isAuthorized({ role, status: "ACTIVE" }, "session.logout")).toBe(true);
  });
});

describe("WP-0.3 c) Separación de autoridad de SYSTEM_ADMIN (RF-001, I-05, V6)", () => {
  const admin = granted("SYSTEM_ADMIN");

  it("no posee ningún permiso de los dominios de negocio S1–S4", () => {
    for (const prefix of BUSINESS_PREFIXES) {
      expect(admin.filter((permission) => permission.startsWith(prefix)), prefix).toEqual([]);
    }
  });

  it("no edita parámetros operativos ni consulta auditoría operativa o integral de negocio", () => {
    for (const permission of [
      "configuration.operational_params.manage",
      "audit.logs.view_all",
      "audit.logs.view_operations",
      "reports.kpi.view",
      "reports.export",
    ] as const) {
      expect(admin, permission).not.toContain(permission);
      expect(isAuthorized({ role: "SYSTEM_ADMIN", status: "ACTIVE" }, permission)).toBe(false);
    }
  });

  it("solo posee sus 11 permisos de M 0.1 más master_data.*, operational_params.view, integration.*, view_security_master y export", () => {
    const allowed = (permission: Permission) =>
      LEGACY_M01.includes(permission) ||
      permission.startsWith("master_data.") ||
      permission.startsWith("integration.") ||
      permission === "configuration.operational_params.view" ||
      permission === "audit.logs.view_security_master" ||
      permission === "audit.logs.export";
    expect(admin.filter((permission) => !allowed(permission))).toEqual([]);
    for (const permission of LEGACY_M01) {
      expect(admin).toContain(permission);
    }
  });

  it("su lista es explícita y no equivale al catálogo completo", () => {
    expect(admin.length).toBeLessThan(PERMISSIONS.length);
  });
});

describe("WP-0.3 d) Sin herencia jerárquica para OPERATIONS_MANAGER (RN-32)", () => {
  const manager = granted("OPERATIONS_MANAGER");

  it("no posee administración de identidad ni de política de seguridad", () => {
    expect(manager.filter((permission) => permission.startsWith("identity.users."))).toEqual([]);
    expect(manager).not.toContain("security.policy.update");
    expect(manager).not.toContain("security.policy.read");
  });

  it("no posee permisos exclusivos de operación de piso ni comerciales", () => {
    for (const prefix of [
      "reception.weighing.",
      "reception.lab.",
      "operations.shift",
      "commercial.contracts.",
      "commercial.dispatch.",
    ]) {
      expect(manager.filter((permission) => permission.startsWith(prefix)), prefix).toEqual([]);
    }
  });

  it("no hereda la lista de ningún otro rol", () => {
    for (const role of ROLE_CODES.filter((candidate) => candidate !== "OPERATIONS_MANAGER")) {
      const other = granted(role);
      const inheritsAll = other.every((permission) => manager.includes(permission));
      expect(inheritsAll, `OPERATIONS_MANAGER ⊇ ${role}`).toBe(false);
    }
  });
});

describe("WP-0.3 e) Segregación de auditoría (RF-007)", () => {
  const auditOf = (role: RoleCode) => granted(role).filter((permission) => permission.startsWith("audit.logs."));

  it("asigna a cada rol autorizado únicamente su ámbito de consulta", () => {
    expect(auditOf("SYSTEM_ADMIN")).toEqual(["audit.logs.view_security_master", "audit.logs.export"]);
    expect(auditOf("OPERATIONS_MANAGER")).toEqual(["audit.logs.view_all", "audit.logs.export"]);
    expect(auditOf("METALLURGIST")).toEqual(["audit.logs.view_operations", "audit.logs.export"]);
  });

  it.each(["COMMERCIAL_OFFICER", "LAB_CHEMIST", "QUALITY_ANALYST", "WEIGHBRIDGE_OPERATOR", "PLANT_OPERATOR"] as const)(
    "%s no posee ningún permiso de auditoría",
    (role) => {
      expect(auditOf(role)).toEqual([]);
      expect(granted(role).filter((permission) => permission.startsWith("audit."))).toEqual([]);
    },
  );
});

describe("WP-0.3 f) Instantánea explícita de la matriz contra el Anexo B", () => {
  it("la tabla transcrita cubre los 57 códigos una sola vez", () => {
    const rows = ANNEX_B.map(([permission]) => permission);
    expect(new Set(rows).size).toBe(rows.length);
    expect([...rows].sort()).toEqual([...PERMISSIONS].sort());
  });

  it.each(ROLE_CODES)("ROLE_PERMISSIONS.%s coincide exactamente con el Anexo B", (role) => {
    expect([...granted(role)].sort()).toEqual([...expectedMatrix()[role]].sort());
    expect(granted(role)).toHaveLength(EXPECTED_COUNTS[role]);
  });

  it("isAuthorized concede exactamente las celdas marcadas y deniega todas las demás", () => {
    const matrix = expectedMatrix();
    for (const role of ROLE_CODES) {
      for (const permission of PERMISSIONS) {
        expect(isAuthorized({ role, status: "ACTIVE" }, permission), `${role} × ${permission}`).toBe(
          matrix[role].includes(permission),
        );
      }
    }
  });
});
