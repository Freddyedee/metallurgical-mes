"use client";

import { useActionState } from "react";
import { logoutAction } from "@/app/(authenticated)/_actions/logout";
import type { ClientSessionSummary } from "@/app/_server/authorization";
import { IDLE_ACTION_RESULT, type ActionResult } from "@/app/_shared/action-result";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export interface AppHeaderProps {
  readonly user: ClientSessionSummary;
}

export function AppHeader({ user }: AppHeaderProps) {
  const [state, formAction, isPending] = useActionState<ActionResult, FormData>(
    logoutAction,
    IDLE_ACTION_RESULT,
  );

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            MES Metalúrgico
          </p>
          <h1 className="text-base font-semibold text-slate-900">
            Control de Identidad y Acceso
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-medium text-slate-900">{user.displayName}</p>
            <p className="text-xs text-slate-500">
              {user.roleName} · <span className="font-mono">{user.loginIdentifier}</span>
            </p>
          </div>
          <form action={formAction}>
            <Button type="submit" variant="secondary" disabled={isPending}>
              {isPending ? "Saliendo..." : "Cerrar sesión"}
            </Button>
          </form>
        </div>
      </div>

      {state.status === "error" ? (
        <div className="px-6 pb-3">
          <Alert variant="error">{state.message}</Alert>
        </div>
      ) : null}
    </header>
  );
}
