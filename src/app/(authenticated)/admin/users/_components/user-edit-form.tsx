"use client";

import { useActionState } from "react";
import { updateUserAction } from "@/app/(authenticated)/admin/users/_actions/update-user";
import { IDLE_ACTION_RESULT, type ActionResult } from "@/app/_shared/action-result";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import type { AdminUserDto } from "@/modules/identity/application/dto/admin-user.dto";

export interface UserEditFormProps {
  readonly user: AdminUserDto;
}

export function UserEditForm({ user }: UserEditFormProps) {
  const [state, formAction, isPending] = useActionState<ActionResult, FormData>(
    updateUserAction,
    IDLE_ACTION_RESULT,
  );

  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;

  return (
    <section
      aria-labelledby="edit-user-heading"
      className="rounded-lg border border-slate-200 bg-white p-6 space-y-4"
    >
      <div>
        <h3 id="edit-user-heading" className="text-base font-semibold text-slate-900">
          Datos de la cuenta
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          El identificador de acceso no es modificable.
        </p>
      </div>

      {state.status === "success" ? (
        <Alert variant="success">{state.message}</Alert>
      ) : null}
      {state.status === "error" ? (
        <Alert variant="error">{state.message}</Alert>
      ) : null}

      <form action={formAction} className="space-y-4" noValidate>
        <input type="hidden" name="userId" value={user.id} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="edit-firstName"
            label="Nombre"
            error={fieldErrors?.firstName}
            required
          >
            <Input
              id="edit-firstName"
              name="firstName"
              type="text"
              defaultValue={user.firstName}
              disabled={isPending}
              invalid={Boolean(fieldErrors?.firstName)}
              required
            />
          </FormField>

          <FormField
            id="edit-lastName"
            label="Apellido"
            error={fieldErrors?.lastName}
            required
          >
            <Input
              id="edit-lastName"
              name="lastName"
              type="text"
              defaultValue={user.lastName}
              disabled={isPending}
              invalid={Boolean(fieldErrors?.lastName)}
              required
            />
          </FormField>
        </div>

        <FormField
          id="edit-email"
          label="Correo electrónico"
          error={fieldErrors?.email}
          required
        >
          <Input
            id="edit-email"
            name="email"
            type="email"
            defaultValue={user.email}
            disabled={isPending}
            invalid={Boolean(fieldErrors?.email)}
            required
          />
        </FormField>

        <div>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Guardando..." : "Guardar cambios"}
          </Button>
        </div>
      </form>
    </section>
  );
}
