import { describe, expect, it } from "vitest";
import {
  NAVIGATION_ITEMS,
  getVisibleNavigationItems,
} from "@/components/layout/navigation";
import { ROLE_CODES, type RoleCode } from "@/modules/identity/domain/role";

const EXPECTED_VISIBLE_HREFS_BY_ROLE: Readonly<Record<RoleCode, readonly string[]>> = {
  SYSTEM_ADMIN: [
    "/",
    "/profile",
    "/admin/users",
    "/admin/security",
    "/admin/master-data",
    "/admin/parameters",
  ],
  OPERATIONS_MANAGER: [
    "/",
    "/profile",
    "/reception",
    "/operations",
    "/balance",
    "/commercial",
    "/admin/master-data",
    "/admin/parameters",
  ],
  METALLURGIST: [
    "/",
    "/profile",
    "/reception",
    "/operations",
    "/balance",
    "/commercial",
    "/admin/parameters",
  ],
  COMMERCIAL_OFFICER: [
    "/",
    "/profile",
    "/reception",
    "/commercial",
  ],
  LAB_CHEMIST: [
    "/",
    "/profile",
    "/reception",
  ],
  QUALITY_ANALYST: [
    "/",
    "/profile",
    "/operations",
    "/commercial",
  ],
  WEIGHBRIDGE_OPERATOR: [
    "/",
    "/profile",
    "/reception",
  ],
  PLANT_OPERATOR: [
    "/",
    "/profile",
    "/reception",
    "/operations",
  ],
};

describe("navigation.ts — visibilidad raíz de M 0.1 y WP-0.5 por rol", () => {
  it("registra exactamente las 4 rutas de M 0.1 y las 6 rutas raíz nuevas (sin subpantallas)", () => {
    expect(
      NAVIGATION_ITEMS.map((item) => ({
        href: item.href,
        permission: item.permission,
      })),
    ).toEqual([
      { href: "/", permission: undefined },
      { href: "/profile", permission: undefined },
      { href: "/reception", permission: "reception.records.view" },
      { href: "/operations", permission: "operations.records.view" },
      { href: "/balance", permission: "balance.records.view" },
      { href: "/commercial", permission: "commercial.records.view" },
      { href: "/admin/users", permission: "identity.users.list" },
      { href: "/admin/security", permission: "security.policy.read" },
      { href: "/admin/master-data", permission: "master_data.catalog.view" },
      {
        href: "/admin/parameters",
        permission: "configuration.operational_params.view",
      },
    ]);
  });

  it("cubre exactamente los 8 roles oficiales del catálogo", () => {
    expect(Object.keys(EXPECTED_VISIBLE_HREFS_BY_ROLE).sort()).toEqual(
      [...ROLE_CODES].sort(),
    );
  });

  it.each(ROLE_CODES)(
    "devuelve únicamente las rutas permitidas para el rol %s",
    (roleCode) => {
      const visibleHrefs = getVisibleNavigationItems({
        actorId: `actor-${roleCode}`,
        actorRole: roleCode,
        actorStatus: "ACTIVE",
      }).map((item) => item.href);

      expect(visibleHrefs).toEqual(EXPECTED_VISIBLE_HREFS_BY_ROLE[roleCode]);
    },
  );

  it("impide que SYSTEM_ADMIN vea los módulos operativos y comerciales S1–S4", () => {
    const visibleHrefs = getVisibleNavigationItems({
      actorId: "admin-01",
      actorRole: "SYSTEM_ADMIN",
      actorStatus: "ACTIVE",
    }).map((item) => item.href);

    expect(visibleHrefs).toContain("/admin/master-data");
    expect(visibleHrefs).toContain("/admin/parameters");
    expect(visibleHrefs).not.toContain("/reception");
    expect(visibleHrefs).not.toContain("/operations");
    expect(visibleHrefs).not.toContain("/balance");
    expect(visibleHrefs).not.toContain("/commercial");
  });

  it("oculta todas las rutas con permiso cuando la cuenta está inactiva", () => {
    const visibleHrefs = getVisibleNavigationItems({
      actorId: "inactive-01",
      actorRole: "SYSTEM_ADMIN",
      actorStatus: "INACTIVE",
    }).map((item) => item.href);

    expect(visibleHrefs).toEqual(["/", "/profile"]);
  });
});
