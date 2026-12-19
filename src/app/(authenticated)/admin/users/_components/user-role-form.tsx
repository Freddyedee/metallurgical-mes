"use client";

import { useActionState, useRef, useState } from "react";
import { changeUserRoleAction } from "@/app/(authenticated)/admin/users/_actions/change-user-role";
import { IDLE_ACTION_RESULT, type ActionResult } from "@/app/_shared/action-result";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormField } from "@/components/ui/form-field";
import { Select } from "@/components/ui/select";
import type { AdminUserDto } from "@/modules/identity/application/dto/admin-user.dto";
import { ROLE_CODES, ROLE_LABELS, type RoleCode } from "@/modules/identity/domain/role";

export interface UserRoleFormProps {
  readonly user: AdminUserDto;
  readonly isSelf: boolean;
}

export function UserRoleForm({ user, isSelf }: UserRoleFormProps) {
  const [state, formAction, isPending] = useActionState<ActionResult, FormData>(
    changeUserRoleAction,
    IDLE_ACTION_RESULT,
  );
  const [selectedRole, setSelectedRole] = useState<RoleCode>(user.role);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const hasChanged = selectedRole !== user.role;

  return (
    <section
      aria-labelledby="change-role-heading"
      className="rounded-lg border border-slate-200 bg-white p-6 space-y-4"
    >
      <div>
        <h3 id="change-role-heading" className="text-base font-semibold text-slate-900">
          Rol asignado
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Cambiar el rol revoca inmediatamente todas las sesiones activas de la cuenta.
        </p>
      </div>

      {state.status === "success" ? (
        <Alert variant="success">{state.message}</Alert>
      ) : null}
      {state.status === "error" ? (
        <Alert variant="error">{state.message}</Alert>
      ) : null}

      <form ref={formRef} action={formAction} className="space-y-4">
        <input type="hidden" name="userId" value={user.id} />

        <FormField id="newRole" label="Rol oficial">
          <Select
            id="newRole"
            name="newRole"
            value={selectedRole}
            onChange={(event) => setSelectedRole(event.target.value as RoleCode)}
            disabled={isPending}
          >
            {ROLE_CODES.map((code) => (
              <option key={code} value={code}>
                {ROLE_LABELS[code]}
              </option>
            ))}
          </Select>
        </FormField>

        <div>
          <Button
            type="button"
            variant="secondary"
            disabled={isPending || !hasChanged}
            onClick={() => setConfirmOpen(true)}
          >
            Cambiar rol
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirmar cambio de rol"
        description={
          <p>
            ¿Deseas cambiar el rol de <strong>{user.firstName} {user.lastName}</strong> de{" "}
            <strong>{ROLE_LABELS[user.role]}</strong> a{" "}
            <strong>{ROLE_LABELS[selectedRole]}</strong>? Todas sus sesiones activas serán
            revocadas.
            {isSelf
              ? " Al tratarse de tu propia cuenta, tu sesión actual se cerrará de inmediato."
              : ""}
          </p>
        }
        confirmLabel="Confirmar cambio de rol"
        variant="primary"
        pending={isPending}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          formRef.current?.requestSubmit();
        }}
      />
    </section>
  );
}
