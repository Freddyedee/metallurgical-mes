import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { isNextNavigationError } from "@/app/_server/action-error-mapper";
import {
  isForbiddenError,
  isUnauthenticatedError,
  requirePermission,
} from "@/app/_server/authorization";
import { AccessDeniedPanel } from "@/components/layout/access-denied-panel";
import { ServiceUnavailablePanel } from "@/components/layout/service-unavailable-panel";

export default async function MasterDataLayout({
  children,
}: {
  readonly children: ReactNode;
}) {
  try {
    await requirePermission("master_data.catalog.view");
  } catch (error) {
    if (isNextNavigationError(error)) {
      throw error;
    }
    if (isUnauthenticatedError(error)) {
      redirect("/login");
    }
    if (isForbiddenError(error)) {
      return (
        <AccessDeniedPanel message="No tienes permisos para acceder al módulo de Datos maestros." />
      );
    }
    return <ServiceUnavailablePanel />;
  }

  return (
    <div className="space-y-6">
      {/* Espacio reservado para la subnavegación interna de M 0.2 (Datos maestros). Agregar aquí sin editar src/components/layout/navigation.ts. */}
      {children}
    </div>
  );
}
