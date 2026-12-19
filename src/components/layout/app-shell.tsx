import type { ReactNode } from "react";
import type { ClientSessionSummary } from "@/app/_server/authorization";
import { AppHeader } from "./app-header";
import { AppSidebar, type SidebarNavItem } from "./app-sidebar";

export interface AppShellProps {
  readonly user: ClientSessionSummary;
  readonly navItems: readonly SidebarNavItem[];
  readonly children: ReactNode;
}

export function AppShell({ user, navItems, children }: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppHeader user={user} />
      <div className="flex flex-1 flex-col md:flex-row">
        <AppSidebar items={navItems} />
        <main className="flex-1 p-6 md:p-8 max-w-5xl w-full">{children}</main>
      </div>
    </div>
  );
}
