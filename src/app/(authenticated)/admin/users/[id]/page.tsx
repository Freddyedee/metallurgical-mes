import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isNextNavigationError } from "@/app/_server/action-error-mapper";
import {
  isForbiddenError,
  isUnauthenticatedError,
  requireAuthenticatedUser,
} from "@/app/_server/authorization";
import { UserAccessControls } from "@/app/(authenticated)/admin/users/_components/user-access-controls";
import { UserEditForm } from "@/app/(authenticated)/admin/users/_components/user-edit-form";
import { UserRoleForm } from "@/app/(authenticated)/admin/users/_components/user-role-form";
import { AccessDeniedPanel } from "@/components/layout/access-denied-panel";
import { ServiceUnavailablePanel } from "@/components/layout/service-unavailable-panel";
import { getIdentityComposition } from "@/infrastructure/composition/identity";
import type { AdminUserDto } from "@/modules/identity/application/dto/admin-user.dto";
import { IdentityApplicationError } from "@/modules/identity/application/errors/identity-application-error";
import { getRoleName } from "@/modules/identity/domain/role";

export const dynamic = "force-dynamic";

export default async function AdminUserDetailPage({
  params,
}: {
  readonly params: Promise<{ readonly id: string }>;
}) {
  const sessionUser = await requireAuthenticatedUser();
  const { id } = await params;

  let user: AdminUserDto | null = null;
  let forbidden = false;
  let unavailable = false;

  try {
    const { getUser } = getIdentityComposition();
    user = await getUser.execute(sessionUser.actor, { userId: id });
  } catch (error) {
    if (isNextNavigationError(error)) {
      throw error;
    }
    if (isUnauthenticatedError(error)) {
      redirect("/login");
    }
    if (isForbiddenError(error)) {
      forbidden = true;
    } else if (error instanceof IdentityApplicationError && error.code === "USER_NOT_FOUND") {
      notFound();
    } else {
      unavailable = true;
    }
  }

  if (forbidden) {
    return <AccessDeniedPanel message="No tienes permisos para administrar esta cuenta." />;
  }

  if (unavailable || !user) {
    return <ServiceUnavailablePanel />;
  }

  const isSelf = user.id === sessionUser.actor.actorId;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/users"
            className="text-xs font-medium text-sky-700 hover:text-sky-900 hover:underline"
          >
            ← Volver al listado de usuarios
          </Link>
          <h2 className="mt-1 text-2xl font-semibold text-slate-900">
            {user.firstName} {user.lastName}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            <span className="font-mono">{user.loginIdentifier}</span> · {getRoleName(user.role)} ·{" "}
            <span
              className={
                user.status === "ACTIVE"
                  ? "font-medium text-emerald-700"
                  : "font-medium text-slate-600"
              }
            >
              {user.status === "ACTIVE" ? "Activa" : "Inactiva"}
            </span>
          </p>
        </div>
      </div>

      <UserEditForm key={`edit-${user.id}`} user={user} />
      <UserRoleForm key={`role-${user.id}`} user={user} isSelf={isSelf} />
      <UserAccessControls user={user} isSelf={isSelf} />
    </div>
  );
}
