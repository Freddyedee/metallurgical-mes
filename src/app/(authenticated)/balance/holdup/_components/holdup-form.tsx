"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";

import type { ActionResult } from "@/app/_shared/action-result";
import { Alert } from "@/components/ui/alert";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { PreparedHoldup } from "@/modules/balance/application/dto/holdup/holdup-dto";

import { certifyHoldupAction } from "../_actions/certify-holdup";
import { previewHoldupAction } from "../_actions/preview-holdup";
import { NEW_STEPS, formatDate } from "../_lib/messages";
import type { ResultView } from "../_lib/result-view";
import { HoldupActions } from "./holdup-actions";
import { ResultsPanel } from "./results-panel";
import { StepBar } from "./step-bar";
import { useHydrated } from "./use-hydrated";
import { VesselFields } from "./vessel-fields";

/** Calcular y luego certificar: cualquier cambio invalida el cálculo mostrado. */
export function HoldupForm({ prepared }: { readonly prepared: PreparedHoldup }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [outcome, setOutcome] = useState<ActionResult<ResultView> | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();
  const isReady = useHydrated();

  const preview = outcome?.status === "success" ? outcome.data : undefined;
  const errors = outcome?.status === "error" ? (outcome.fieldErrors ?? {}) : {};

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(async () => setOutcome(await previewHoldupAction(data)));
  }

  function certify() {
    const data = new FormData(formRef.current as HTMLFormElement);
    startTransition(async () => {
      const result = await certifyHoldupAction(data);
      setConfirming(false);
      if (result?.status === "error") {
        setOutcome(result);
      }
    });
  }

  return (
    <div className="space-y-4">
      <StepBar steps={NEW_STEPS} current={preview ? 3 : 1} />
      <form ref={formRef} onSubmit={calculate} onChange={() => setOutcome(null)} noValidate className="space-y-4">
        <input type="hidden" name="circuitId" value={prepared.circuitId} />
        <input type="hidden" name="productionDate" value={prepared.productionDate} />
        {prepared.elements.map((element) => (
          <input key={element.elementSymbol} type="hidden" name="element" value={element.elementSymbol} />
        ))}
        {prepared.vessels.map((vessel) => (
          <VesselFields key={vessel.vesselId} vessel={vessel} elements={prepared.elements} errors={errors} />
        ))}
        {outcome?.status === "error" ? (
          <Alert variant="error">
            {outcome.message}
            {errors["circuito.vessels"] ? ` ${errors["circuito.vessels"]}` : ""}
          </Alert>
        ) : null}
        <p className="text-sm text-slate-600">
          Registre al menos una ley por espesador; las demás pueden quedar vacías.
        </p>
        <HoldupActions
          isPending={isPending || !isReady}
          hasPreview={preview !== undefined}
          isSealed={prepared.isSealed}
          onCertify={() => setConfirming(true)}
        />
      </form>
      {preview ? <ResultsPanel result={preview} title="Resultado calculado, aún sin guardar" /> : null}
      <ConfirmDialog
        open={confirming}
        title="Certificar cubicación"
        description={`Se emitirá el certificado oficial de ${prepared.circuitCode} del ${formatDate(prepared.productionDate)}.`}
        confirmLabel="Certificar"
        variant="primary"
        pending={isPending}
        onConfirm={certify}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
}
