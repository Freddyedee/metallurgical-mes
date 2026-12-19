"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/login/_actions/login";
import { IDLE_ACTION_RESULT, type ActionResult } from "@/app/_shared/action-result";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";

export function LoginForm() {
  const [state, formAction, isPending] = useActionState<ActionResult, FormData>(
    loginAction,
    IDLE_ACTION_RESULT,
  );

  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {state.status === "error" && !fieldErrors ? (
        <Alert variant="error">{state.message}</Alert>
      ) : null}

      <FormField
        id="loginIdentifier"
        label="Identificador de acceso"
        error={fieldErrors?.loginIdentifier}
        required
      >
        <Input
          id="loginIdentifier"
          name="loginIdentifier"
          type="text"
          autoComplete="username"
          placeholder="ej. admin.planta"
          disabled={isPending}
          invalid={Boolean(fieldErrors?.loginIdentifier)}
          required
        />
      </FormField>

      <FormField
        id="password"
        label="Contraseña"
        error={fieldErrors?.password}
        required
      >
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          disabled={isPending}
          invalid={Boolean(fieldErrors?.password)}
          required
        />
      </FormField>

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Verificando credenciales..." : "Iniciar sesión"}
      </Button>
    </form>
  );
}
