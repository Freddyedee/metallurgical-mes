import { redirect } from "next/navigation";
import { isNextNavigationError } from "@/app/_server/action-error-mapper";
import {
  isForbiddenError,
  isUnauthenticatedError,
  requirePermission,
} from "@/app/_server/authorization";
import { UserCreateForm } from "@/app/(authenticated)/admin/users/_components/user-create-form";
import { AccessDeniedPanel } from "@/components/layout/access-denied-panel";
import { ServiceUnavailablePanel } from "@/components/layout/service-unavailable-panel";

export const dynamic = "force-dynamic";

export default async function NewAdminUserPage() {
  try {
    await requirePermission("identity.users.create");
  } catch (error) {
    if (isNextNavigationError(error)) {
      throw error;
    }
    if (isUnauthenticatedError(error)) {
      redirect("/login");
    }
    if (isForbiddenError(error)) {
      return <AccessDeniedPanel message="No tienes permisos para registrar nuevas cuentas." />;
    }
    return <ServiceUnavailablePanel />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Registrar usuario</h2>
        <p className="mt-1 text-sm text-slate-600">
          Crea una cuenta para personal autorizado y asigna su rol oficial y contraseña inicial.
        </p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <UserCreateForm />
      </div>
    </div>
  );
}
