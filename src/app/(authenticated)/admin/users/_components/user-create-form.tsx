"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createUserAction } from "@/app/(authenticated)/admin/users/_actions/create-user";
import { IDLE_ACTION_RESULT, type ActionResult } from "@/app/_shared/action-result";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ROLE_CODES, ROLE_LABELS } from "@/modules/identity/domain/role";

export function UserCreateForm() {
  const [state, formAction, isPending] = useActionState<ActionResult, FormData>(
    createUserAction,
    IDLE_ACTION_RESULT,
  );

  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {state.status === "error" ? (
        <Alert variant="error">{state.message}</Alert>
      ) : null}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormField
          id="firstName"
          label="Nombre"
          error={fieldErrors?.firstName}
          required
        >
          <Input
            id="firstName"
            name="firstName"
            type="text"
            disabled={isPending}
            invalid={Boolean(fieldErrors?.firstName)}
            required
          />
        </FormField>

        <FormField
          id="lastName"
          label="Apellido"
          error={fieldErrors?.lastName}
          required
        >
          <Input
            id="lastName"
            name="lastName"
            type="text"
            disabled={isPending}
            invalid={Boolean(fieldErrors?.lastName)}
            required
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormField
          id="loginIdentifier"
          label="Identificador de acceso"
          helperText="Único por cuenta. Se normaliza a minúsculas."
          error={fieldErrors?.loginIdentifier}
          required
        >
          <Input
            id="loginIdentifier"
            name="loginIdentifier"
            type="text"
            autoComplete="off"
            disabled={isPending}
            invalid={Boolean(fieldErrors?.loginIdentifier)}
            required
          />
        </FormField>

        <FormField
          id="email"
          label="Correo electrónico"
          error={fieldErrors?.email}
          required
        >
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="off"
            disabled={isPending}
            invalid={Boolean(fieldErrors?.email)}
            required
          />
        </FormField>
      </div>

      <FormField
        id="role"
        label="Rol oficial"
        helperText="Cada cuenta posee exactamente un rol del catálogo oficial."
        error={fieldErrors?.role}
        required
      >
        <Select
          id="role"
          name="role"
          defaultValue="PLANT_OPERATOR"
          disabled={isPending}
          invalid={Boolean(fieldErrors?.role)}
          required
        >
          {ROLE_CODES.map((code) => (
            <option key={code} value={code}>
              {ROLE_LABELS[code]}
            </option>
          ))}
        </Select>
      </FormField>

      <FormField
        id="initialPassword"
        label="Contraseña inicial"
        helperText="Mínimo 15 caracteres (hasta 64). No reutilizar contraseñas comunes ni datos personales."
        error={fieldErrors?.initialPassword}
        required
      >
        <Input
          id="initialPassword"
          name="initialPassword"
          type="password"
          autoComplete="new-password"
          disabled={isPending}
          invalid={Boolean(fieldErrors?.initialPassword)}
          required
        />
      </FormField>

      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Registrando cuenta..." : "Registrar cuenta"}
        </Button>
        <Link
          href="/admin/users"
          className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
