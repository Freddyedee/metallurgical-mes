import { redirect } from "next/navigation";
import { isNextNavigationError } from "@/app/_server/action-error-mapper";
import { readSessionToken } from "@/app/_server/session";
import { SecurityPolicyForm } from "@/app/(authenticated)/admin/security/_components/security-policy-form";
import { AccessDeniedPanel } from "@/components/layout/access-denied-panel";
import { ServiceUnavailablePanel } from "@/components/layout/service-unavailable-panel";
import { getConfigurationComposition } from "@/infrastructure/composition/configuration";
import type { SecurityPolicyDto } from "@/modules/configuration/application/dto/security-policy.dto";
import { ConfigurationApplicationError } from "@/modules/configuration/application/errors/configuration-application-error";

export const dynamic = "force-dynamic";

export default async function AdminSecurityPage() {
  const sessionId = await readSessionToken();
  if (!sessionId) {
    redirect("/login");
  }

  let policy: SecurityPolicyDto | null = null;
  let forbidden = false;
  let unavailable = false;

  try {
    const { getSecurityPolicy } = getConfigurationComposition();
    policy = await getSecurityPolicy.execute({ sessionId });
  } catch (error) {
    if (isNextNavigationError(error)) {
      throw error;
    }
    if (error instanceof ConfigurationApplicationError) {
      if (error.code === "UNAUTHENTICATED") {
        redirect("/login");
      }
      if (error.code === "FORBIDDEN") {
        forbidden = true;
      } else {
        unavailable = true;
      }
    } else {
      unavailable = true;
    }
  }

  if (forbidden) {
    return (
      <AccessDeniedPanel message="No tienes permisos para consultar la política de seguridad." />
    );
  }

  if (unavailable || !policy) {
    return <ServiceUnavailablePanel />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Política de seguridad</h2>
        <p className="mt-1 text-sm text-slate-600">
          Configuración conjunta de bloqueo temporal por intentos fallidos de inicio de sesión.
        </p>
      </div>

      <SecurityPolicyForm policy={policy} />
    </div>
  );
}
