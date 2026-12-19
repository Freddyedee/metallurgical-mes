"use client";

import { useActionState } from "react";
import { updateSecurityPolicyAction } from "@/app/(authenticated)/admin/security/_actions/update-security-policy";
import { IDLE_ACTION_RESULT, type ActionResult } from "@/app/_shared/action-result";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { SecurityPolicyDto } from "@/modules/configuration/application/dto/security-policy.dto";

export interface SecurityPolicyFormProps {
  readonly policy: SecurityPolicyDto;
}

export function SecurityPolicyForm({ policy }: SecurityPolicyFormProps) {
  const [state, formAction, isPending] = useActionState<
    ActionResult<SecurityPolicyDto>,
    FormData
  >(updateSecurityPolicyAction, IDLE_ACTION_RESULT);

  const currentPolicy = state.status === "success" && state.data ? state.data : policy;
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Política vigente persistida
        </h3>
        <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-slate-500">
              Intentos fallidos máximos
            </dt>
            <dd className="mt-1 text-2xl font-semibold text-slate-900">
              {currentPolicy.maxFailedAttempts}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">
              Duración del bloqueo temporal
            </dt>
            <dd className="mt-1 text-2xl font-semibold text-slate-900">
              {currentPolicy.lockoutDurationMinutes} minutos
            </dd>
          </div>
        </dl>
      </section>

      <section
        aria-labelledby="update-policy-heading"
        className="rounded-lg border border-slate-200 bg-white p-6 space-y-5"
      >
        <div>
          <h3 id="update-policy-heading" className="text-base font-semibold text-slate-900">
            Actualizar parámetros de bloqueo
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Ambos parámetros se actualizan de forma conjunta. Si modificas al menos un valor, debes
            ingresar una justificación. Los bloqueos ya establecidos conservan su vencimiento.
          </p>
        </div>

        {state.status === "success" ? (
          <Alert variant="success">{state.message}</Alert>
        ) : null}
        {state.status === "error" ? (
          <Alert variant={state.code === "INDETERMINATE" ? "warning" : "error"}>
            {state.message}
          </Alert>
        ) : null}

        <form action={formAction} className="space-y-5" noValidate>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <FormField
              id="maxFailedAttempts"
              label="Intentos fallidos máximos"
              helperText="Número entero entre 3 y 10."
              error={fieldErrors?.maxFailedAttempts}
              required
            >
              <Input
                id="maxFailedAttempts"
                name="maxFailedAttempts"
                type="number"
                min={3}
                max={10}
                step={1}
                defaultValue={policy.maxFailedAttempts}
                disabled={isPending}
                invalid={Boolean(fieldErrors?.maxFailedAttempts)}
                required
              />
            </FormField>

            <FormField
              id="lockoutDurationMinutes"
              label="Duración del bloqueo (minutos)"
              helperText="Número entero entre 5 y 60 minutos."
              error={fieldErrors?.lockoutDurationMinutes}
              required
            >
              <Input
                id="lockoutDurationMinutes"
                name="lockoutDurationMinutes"
                type="number"
                min={5}
                max={60}
                step={1}
                defaultValue={policy.lockoutDurationMinutes}
                disabled={isPending}
                invalid={Boolean(fieldErrors?.lockoutDurationMinutes)}
                required
              />
            </FormField>
          </div>

          <FormField
            id="reason"
            label="Motivo de la modificación"
            helperText="Obligatorio cuando cambie algún parámetro. No es necesario si no hay cambios efectivos."
            error={fieldErrors?.reason}
          >
            <Textarea
              id="reason"
              name="reason"
              rows={3}
              placeholder="Ej. Ajuste de política de seguridad conforme a revisión operativa."
              disabled={isPending}
              invalid={Boolean(fieldErrors?.reason)}
            />
          </FormField>

          <div>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Guardando política..." : "Guardar política"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
