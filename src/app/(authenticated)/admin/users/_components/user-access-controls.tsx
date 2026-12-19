"use client";

import { useActionState, useRef, useState } from "react";
import { deactivateUserAction } from "@/app/(authenticated)/admin/users/_actions/deactivate-user";
import { revokeUserSessionsAction } from "@/app/(authenticated)/admin/users/_actions/revoke-user-sessions";
import { unlockUserAction } from "@/app/(authenticated)/admin/users/_actions/unlock-user";
import { IDLE_ACTION_RESULT, type ActionResult } from "@/app/_shared/action-result";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { AdminUserDto } from "@/modules/identity/application/dto/admin-user.dto";

export interface UserAccessControlsProps {
  readonly user: AdminUserDto;
  readonly isSelf: boolean;
}

type ConfirmActionKind = "unlock" | "revoke" | "deactivate" | null;

export function UserAccessControls({ user, isSelf }: UserAccessControlsProps) {
  const [unlockState, unlockFormAction, isUnlockPending] = useActionState<ActionResult, FormData>(
    unlockUserAction,
    IDLE_ACTION_RESULT,
  );
  const [revokeState, revokeFormAction, isRevokePending] = useActionState<ActionResult, FormData>(
    revokeUserSessionsAction,
    IDLE_ACTION_RESULT,
  );
  const [deactivateState, deactivateFormAction, isDeactivatePending] = useActionState<
    ActionResult,
    FormData
  >(deactivateUserAction, IDLE_ACTION_RESULT);

  const [openDialog, setOpenDialog] = useState<ConfirmActionKind>(null);

  const unlockFormRef = useRef<HTMLFormElement>(null);
  const revokeFormRef = useRef<HTMLFormElement>(null);
  const deactivateFormRef = useRef<HTMLFormElement>(null);

  const isInactive = user.status === "INACTIVE";

  return (
    <section
      aria-labelledby="access-controls-heading"
      className="rounded-lg border border-slate-200 bg-white p-6 space-y-5"
    >
      <div>
        <h3 id="access-controls-heading" className="text-base font-semibold text-slate-900">
          Gestión de acceso y sesiones
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Operaciones de seguridad sobre esta cuenta. Cada operación requiere confirmación.
        </p>
      </div>

      {/* Desbloqueo temporal */}
      <div className="border-t border-slate-200 pt-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-900">Desbloquear acceso temporal</p>
            <p className="text-xs text-slate-600">
              Restablece el contador de intentos fallidos y el bloqueo temporal sin reactivar cuentas inactivas.
            </p>
          </div>
          <form ref={unlockFormRef} action={unlockFormAction}>
            <input type="hidden" name="userId" value={user.id} />
            <Button
              type="button"
              variant="secondary"
              disabled={isUnlockPending}
              onClick={() => setOpenDialog("unlock")}
            >
              {isUnlockPending ? "Desbloqueando..." : "Desbloquear cuenta"}
            </Button>
          </form>
        </div>
        {unlockState.status === "success" ? (
          <Alert variant="success">{unlockState.message}</Alert>
        ) : null}
        {unlockState.status === "error" ? (
          <Alert variant="error">{unlockState.message}</Alert>
        ) : null}
      </div>

      {/* Revocar sesiones */}
      <div className="border-t border-slate-200 pt-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-900">Revocar sesiones activas</p>
            <p className="text-xs text-slate-600">
              {isSelf
                ? "No puedes revocar tus propias sesiones desde aquí; utiliza Cerrar sesión."
                : "Invalida todas las sesiones vigentes de esta cuenta en servidor."}
            </p>
          </div>
          <form ref={revokeFormRef} action={revokeFormAction}>
            <input type="hidden" name="userId" value={user.id} />
            <Button
              type="button"
              variant="secondary"
              disabled={isRevokePending || isSelf}
              onClick={() => setOpenDialog("revoke")}
            >
              {isRevokePending ? "Revocando..." : "Revocar sesiones"}
            </Button>
          </form>
        </div>
        {revokeState.status === "success" ? (
          <Alert variant="success">{revokeState.message}</Alert>
        ) : null}
        {revokeState.status === "error" ? (
          <Alert variant="error">{revokeState.message}</Alert>
        ) : null}
      </div>

      {/* Desactivar cuenta */}
      <div className="border-t border-slate-200 pt-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-900">Desactivar cuenta</p>
            <p className="text-xs text-slate-600">
              {isSelf
                ? "No puedes desactivar tu propia cuenta."
                : isInactive
                  ? "Esta cuenta ya se encuentra inactiva. La reactivación no está habilitada en esta etapa."
                  : "Desactiva administrativamente la cuenta y revoca sus sesiones activas. No existe reactivación en esta etapa."}
            </p>
          </div>
          <form ref={deactivateFormRef} action={deactivateFormAction}>
            <input type="hidden" name="userId" value={user.id} />
            <Button
              type="button"
              variant="danger"
              disabled={isDeactivatePending || isSelf || isInactive}
              onClick={() => setOpenDialog("deactivate")}
            >
              {isDeactivatePending ? "Desactivando..." : "Desactivar cuenta"}
            </Button>
          </form>
        </div>
        {deactivateState.status === "success" ? (
          <Alert variant="success">{deactivateState.message}</Alert>
        ) : null}
        {deactivateState.status === "error" ? (
          <Alert variant="error">{deactivateState.message}</Alert>
        ) : null}
      </div>

      <ConfirmDialog
        open={openDialog === "unlock"}
        title="Confirmar desbloqueo temporal"
        description={
          <p>
            ¿Deseas restablecer los intentos fallidos y el bloqueo temporal de{" "}
            <strong>{user.firstName} {user.lastName}</strong>? El estado administrativo de la
            cuenta no cambiará.
          </p>
        }
        confirmLabel="Confirmar desbloqueo"
        variant="primary"
        pending={isUnlockPending}
        onCancel={() => setOpenDialog(null)}
        onConfirm={() => {
          setOpenDialog(null);
          unlockFormRef.current?.requestSubmit();
        }}
      />

      <ConfirmDialog
        open={openDialog === "revoke"}
        title="Confirmar revocación de sesiones"
        description={
          <p>
            ¿Deseas revocar todas las sesiones activas de{" "}
            <strong>{user.firstName} {user.lastName}</strong>? Su próxima solicitud protegida será
            rechazada hasta que vuelva a iniciar sesión.
          </p>
        }
        confirmLabel="Confirmar revocación"
        variant="danger"
        pending={isRevokePending}
        onCancel={() => setOpenDialog(null)}
        onConfirm={() => {
          setOpenDialog(null);
          revokeFormRef.current?.requestSubmit();
        }}
      />

      <ConfirmDialog
        open={openDialog === "deactivate"}
        title="Confirmar desactivación de cuenta"
        description={
          <p>
            ¿Deseas desactivar la cuenta de <strong>{user.firstName} {user.lastName}</strong>? Sus
            sesiones activas serán revocadas y no podrá iniciar sesión. Esta operación no tiene
            reactivación en esta etapa.
          </p>
        }
        confirmLabel="Confirmar desactivación"
        variant="danger"
        pending={isDeactivatePending}
        onCancel={() => setOpenDialog(null)}
        onConfirm={() => {
          setOpenDialog(null);
          deactivateFormRef.current?.requestSubmit();
        }}
      />
    </section>
  );
}
