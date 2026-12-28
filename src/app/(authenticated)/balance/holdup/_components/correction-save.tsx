import Link from "next/link";

import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";

import { ActionHelp } from "./action-help";

/** Motivo y guardado. Queda fuera del formulario para no invalidar la comparación al escribir. */
export function CorrectionSave({
  certificateId,
  isPending,
  hasChanges,
  reason,
  onReason,
  onSave,
}: {
  readonly certificateId: string;
  readonly isPending: boolean;
  /** `undefined` mientras no se haya comparado. */
  readonly hasChanges: boolean | undefined;
  readonly reason: string;
  readonly onReason: (value: string) => void;
  readonly onSave: () => void;
}) {
  const blocker =
    hasChanges === undefined
      ? "Desactivado: primero pulse «Comparar sin guardar»."
      : !hasChanges
        ? "Desactivado: no hay ningún cambio respecto al certificado."
        : reason.trim() === ""
          ? "Desactivado: escriba el motivo de la corrección."
          : null;
  return (
    <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
      <FormField
        id="reason"
        label="Motivo de la corrección (obligatorio)"
        helperText="Queda registrado en la auditoría. Ejemplo: error al anotar el nivel de cama."
      >
        <Textarea id="reason" rows={2} value={reason} onChange={(event) => onReason(event.target.value)} />
      </FormField>
      <ActionHelp id="save-help" help={blocker ?? "Reemplaza los datos del certificado y sube su revisión."}>
        <Button onClick={onSave} disabled={isPending || blocker !== null} aria-describedby="save-help">
          Guardar corrección
        </Button>
      </ActionHelp>
      <ActionHelp id="cancel-help" help="Vuelve al certificado; no se modifica nada.">
        <Link href={`/balance/holdup/${certificateId}`} aria-describedby="cancel-help" className="text-sm underline">
          Cancelar sin cambios
        </Link>
      </ActionHelp>
    </div>
  );
}
