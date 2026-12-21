import { isValidElement, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { IdentityApplicationError } from "@/modules/identity/application/errors/identity-application-error";
import type { Permission } from "@/modules/identity/domain/permissions";
import { AccessDeniedPanel } from "@/components/layout/access-denied-panel";
import { ServiceUnavailablePanel } from "@/components/layout/service-unavailable-panel";

const { requirePermissionMock, redirectMock } = vi.hoisted(() => ({
  requirePermissionMock: vi.fn(),
  redirectMock: vi.fn((target: string): never => {
    throw Object.assign(new Error(`NEXT_REDIRECT:${target}`), {
      digest: `NEXT_REDIRECT;replace;${target};307;`,
    });
  }),
}));

vi.mock("@/app/_server/authorization", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/app/_server/authorization")>();
  return {
    ...actual,
    requirePermission: requirePermissionMock,
  };
});

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

import ReceptionLayout from "@/app/(authenticated)/reception/layout";
import OperationsLayout from "@/app/(authenticated)/operations/layout";
import BalanceLayout from "@/app/(authenticated)/balance/layout";
import CommercialLayout from "@/app/(authenticated)/commercial/layout";
import MasterDataLayout from "@/app/(authenticated)/admin/master-data/layout";
import ParametersLayout from "@/app/(authenticated)/admin/parameters/layout";
import { dynamic as receptionDynamic } from "@/app/(authenticated)/reception/page";
import { dynamic as operationsDynamic } from "@/app/(authenticated)/operations/page";
import { dynamic as balanceDynamic } from "@/app/(authenticated)/balance/page";
import { dynamic as commercialDynamic } from "@/app/(authenticated)/commercial/page";
import { dynamic as masterDataDynamic } from "@/app/(authenticated)/admin/master-data/page";
import { dynamic as parametersDynamic } from "@/app/(authenticated)/admin/parameters/page";

interface LayoutCase {
  readonly name: string;
  readonly Layout: (props: { readonly children: ReactNode }) => Promise<ReactNode>;
  readonly expectedPermission: Permission;
  readonly pageDynamic: string;
}

const MODULE_LAYOUT_CASES: readonly LayoutCase[] = [
  {
    name: "ReceptionLayout (/reception)",
    Layout: ReceptionLayout,
    expectedPermission: "reception.records.view",
    pageDynamic: receptionDynamic,
  },
  {
    name: "OperationsLayout (/operations)",
    Layout: OperationsLayout,
    expectedPermission: "operations.records.view",
    pageDynamic: operationsDynamic,
  },
  {
    name: "BalanceLayout (/balance)",
    Layout: BalanceLayout,
    expectedPermission: "balance.records.view",
    pageDynamic: balanceDynamic,
  },
  {
    name: "CommercialLayout (/commercial)",
    Layout: CommercialLayout,
    expectedPermission: "commercial.records.view",
    pageDynamic: commercialDynamic,
  },
  {
    name: "MasterDataLayout (/admin/master-data)",
    Layout: MasterDataLayout,
    expectedPermission: "master_data.catalog.view",
    pageDynamic: masterDataDynamic,
  },
  {
    name: "ParametersLayout (/admin/parameters)",
    Layout: ParametersLayout,
    expectedPermission: "configuration.operational_params.view",
    pageDynamic: parametersDynamic,
  },
];

describe("WP-0.5 — protección en servidor de los 6 layouts raíz", () => {
  beforeEach(() => {
    requirePermissionMock.mockReset();
    redirectMock.mockClear();
  });

  it.each(MODULE_LAYOUT_CASES)(
    "$name exige $expectedPermission y renderiza children cuando está autorizado",
    async ({ Layout, expectedPermission }) => {
      requirePermissionMock.mockResolvedValueOnce({
        actorId: "actor-01",
        actorRole: "OPERATIONS_MANAGER",
        actorStatus: "ACTIVE",
        sessionId: "sess-01",
      });

      const sentinel = "contenido-protegido-del-modulo";
      const result = await Layout({ children: sentinel });

      expect(requirePermissionMock).toHaveBeenCalledTimes(1);
      expect(requirePermissionMock).toHaveBeenCalledWith(expectedPermission);
      expect(isValidElement(result)).toBe(true);
      if (isValidElement<{ children?: ReactNode }>(result)) {
        expect(result.props.children).toBe(sentinel);
      }
    },
  );

  it.each(MODULE_LAYOUT_CASES)(
    "$name devuelve AccessDeniedPanel sin exponer children ante FORBIDDEN",
    async ({ Layout, expectedPermission }) => {
      requirePermissionMock.mockRejectedValueOnce(
        new IdentityApplicationError("FORBIDDEN", "Permiso insuficiente"),
      );

      const result = await Layout({ children: "contenido-secreto" });

      expect(requirePermissionMock).toHaveBeenCalledWith(expectedPermission);
      expect(isValidElement(result)).toBe(true);
      if (isValidElement(result)) {
        expect(result.type).toBe(AccessDeniedPanel);
      }
    },
  );

  it.each(MODULE_LAYOUT_CASES)(
    "$name re-lanza errores de redirección de Next.js sin interceptarlos",
    async ({ Layout }) => {
      const nextRedirectError = Object.assign(new Error("NEXT_REDIRECT:/login"), {
        digest: "NEXT_REDIRECT;replace;/login;307;",
      });
      requirePermissionMock.mockRejectedValueOnce(nextRedirectError);

      await expect(Layout({ children: "contenido" })).rejects.toBe(nextRedirectError);
    },
  );

  it.each(MODULE_LAYOUT_CASES)(
    "$name devuelve ServiceUnavailablePanel ante errores inesperados",
    async ({ Layout }) => {
      requirePermissionMock.mockRejectedValueOnce(new Error("Fallo de base de datos"));

      const result = await Layout({ children: "contenido" });

      expect(isValidElement(result)).toBe(true);
      if (isValidElement(result)) {
        expect(result.type).toBe(ServiceUnavailablePanel);
      }
    },
  );

  it.each(MODULE_LAYOUT_CASES)(
    "$name declara dynamic = 'force-dynamic' en su page.tsx",
    ({ pageDynamic }) => {
      expect(pageDynamic).toBe("force-dynamic");
    },
  );
});
