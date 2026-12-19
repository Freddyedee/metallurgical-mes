import Link from "next/link";
import { redirect } from "next/navigation";
import { isNextNavigationError } from "@/app/_server/action-error-mapper";
import {
  canAccessPermission,
  isForbiddenError,
  isUnauthenticatedError,
  requireAuthenticatedUser,
} from "@/app/_server/authorization";
import { UsersTable } from "@/app/(authenticated)/admin/users/_components/users-table";
import { AccessDeniedPanel } from "@/components/layout/access-denied-panel";
import { ServiceUnavailablePanel } from "@/components/layout/service-unavailable-panel";
import { getIdentityComposition } from "@/infrastructure/composition/identity";
import type { AdminUserDto } from "@/modules/identity/application/dto/admin-user.dto";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const sessionUser = await requireAuthenticatedUser();

  let users: readonly AdminUserDto[] | null = null;
  let forbidden = false;
  let unavailable = false;

  try {
    const { listUsers } = getIdentityComposition();
    users = await listUsers.execute(sessionUser.actor);
  } catch (error) {
    if (isNextNavigationError(error)) {
      throw error;
    }
    if (isUnauthenticatedError(error)) {
      redirect("/login");
    }
    if (isForbiddenError(error)) {
      forbidden = true;
    } else {
      unavailable = true;
    }
  }

  if (forbidden) {
    return <AccessDeniedPanel message="No tienes permisos para consultar el listado de usuarios." />;
  }

  if (unavailable || !users) {
    return <ServiceUnavailablePanel />;
  }

  const canCreate = canAccessPermission(sessionUser.actor, "identity.users.create");
  const canRead = canAccessPermission(sessionUser.actor, "identity.users.read");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Usuarios</h2>
          <p className="mt-1 text-sm text-slate-600">
            Cuentas de personal registradas en el sistema.
          </p>
        </div>
        {canCreate ? (
          <Link
            href="/admin/users/new"
            className="inline-flex items-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Registrar usuario
          </Link>
        ) : null}
      </div>

      <UsersTable users={users} canReadUser={canRead} />
    </div>
  );
}
