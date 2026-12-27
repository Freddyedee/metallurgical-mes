"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";

import type { ActionResult } from "@/app/_shared/action-result";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { PreparedVessel, ValuableElement } from "@/modules/balance/application/dto/holdup/holdup-dto";

import { previewCorrectionAction, type CorrectionView } from "../_actions/preview-correction";
import { updateHoldupAction } from "../_actions/update-holdup";
import { CORRECTION_STEPS } from "../_lib/messages";
import { ActionHelp } from "./action-help";
import { ComparisonTable } from "./comparison-table";
import { CorrectionSave } from "./correction-save";
import { StepBar } from "./step-bar";
import { useHydrated } from "./use-hydrated";
import { VesselFields } from "./vessel-fields";

/** Editar, comparar y guardar con motivo: cualquier cambio invalida la comparación. */
export function CorrectionForm({
  certificateId,
  revision,
  vessels,
  elements,
}: {
  readonly certificateId: string;
  readonly revision: number;
  readonly vessels: ReadonlyArray<PreparedVessel>;
  readonly elements: ReadonlyArray<ValuableElement>;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [outcome, setOutcome] = useState<ActionResult<CorrectionView> | null>(null);
  const [reason, setReason] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();
  const isReady = useHydrated();

  const comparison = outcome?.status === "success" ? outcome.data : undefined;
  const errors = outcome?.status === "error" ? (outcome.fieldErrors ?? {}) : {};
  const step = !comparison ? 0 : comparison.hasChanges ? 2 : 1;

  function compare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(async () => setOutcome(await previewCorrectionAction(data)));
  }

  function save() {
    const data = new FormData(formRef.current as HTMLFormElement);
    data.set("reason", reason);
    startTransition(async () => {
      const result = await updateHoldupAction(data);
      setConfirming(false);
      if (result?.status === "error") {
        setOutcome(result);
      }
    });
  }

  return (
    <div className="space-y-4">
      <StepBar steps={CORRECTION_STEPS} current={step} />
      <form ref={formRef} onSubmit={compare} onChange={() => setOutcome(null)} noValidate className="space-y-4">
        <input type="hidden" name="certificateId" value={certificateId} />
        <input type="hidden" name="revision" value={revision} />
        {elements.map((element) => (
          <input key={element.elementSymbol} type="hidden" name="element" value={element.elementSymbol} />
        ))}
        {vessels.map((vessel) => (
          <VesselFields
            key={vessel.vesselId}
            vessel={vessel}
            elements={elements}
            errors={errors}
            gradeHint="Valor certificado"
          />
        ))}
        {outcome?.status === "error" ? <Alert variant="error">{outcome.message}</Alert> : null}
        <ActionHelp id="compare-help" help="Muestra lo certificado junto a lo nuevo. No guarda nada.">
          <Button type="submit" variant="secondary" disabled={isPending || !isReady} aria-describedby="compare-help">
            {isPending ? "Procesando..." : "Comparar sin guardar"}
          </Button>
        </ActionHelp>
      </form>
      {comparison ? <ComparisonTable rows={comparison.rows} /> : null}
      <CorrectionSave
        certificateId={certificateId}
        isPending={isPending}
        hasChanges={comparison?.hasChanges}
        reason={reason}
        onReason={setReason}
        onSave={() => setConfirming(true)}
      />
      <ConfirmDialog
        open={confirming}
        title="Guardar corrección"
        description="El certificado quedará con los datos nuevos. El cambio y su motivo se registran en la auditoría."
        confirmLabel="Guardar corrección"
        variant="primary"
        pending={isPending}
        onConfirm={save}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
}
