import type { ReactNode } from "react";
import {
  requireAuthenticatedUser,
  toClientSessionSummary,
  type AuthenticatedSessionUser,
} from "@/app/_server/authorization";
import { isNextNavigationError } from "@/app/_server/action-error-mapper";
import { AppShell } from "@/components/layout/app-shell";
import { getVisibleNavigationItems } from "@/components/layout/navigation";
import { ServiceUnavailablePanel } from "@/components/layout/service-unavailable-panel";

export const dynamic = "force-dynamic";

export default async function AuthenticatedLayout({
  children,
}: {
  readonly children: ReactNode;
}) {
  let user: AuthenticatedSessionUser;

  try {
    user = await requireAuthenticatedUser();
  } catch (error) {
    if (isNextNavigationError(error)) {
      throw error;
    }
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6">
          <ServiceUnavailablePanel />
        </div>
      </div>
    );
  }

  const navItems = getVisibleNavigationItems(user.actor).map((item) => ({
    label: item.label,
    href: item.href,
  }));

  return (
    <AppShell user={toClientSessionSummary(user)} navItems={navItems}>
      {children}
    </AppShell>
  );
}
