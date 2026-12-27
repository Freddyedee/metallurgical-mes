import { Button } from "@/components/ui/button";

import { ActionHelp } from "./action-help";

/** Calcular y certificar, cada uno con su explicación. */
export function HoldupActions({
  isPending,
  hasPreview,
  isSealed,
  onCertify,
}: {
  readonly isPending: boolean;
  readonly hasPreview: boolean;
  readonly isSealed: boolean;
  readonly onCertify: () => void;
}) {
  const certifyHelp = isSealed
    ? "Desactivado: el balance de este día ya está certificado."
    : hasPreview
      ? "Revise el resultado de abajo. Al certificar se emite el documento oficial."
      : "Desactivado: primero pulse «Calcular sin guardar».";
  return (
    <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
      <ActionHelp id="calculate-help" help="Muestra volumen, masa y ΔI para revisarlos. No guarda nada.">
        <Button type="submit" variant="secondary" disabled={isPending} aria-describedby="calculate-help">
          {isPending ? "Procesando..." : "Calcular sin guardar"}
        </Button>
      </ActionHelp>
      <ActionHelp id="certify-help" help={certifyHelp}>
        <Button
          onClick={onCertify}
          disabled={isPending || !hasPreview || isSealed}
          aria-describedby="certify-help"
        >
          Certificar
        </Button>
      </ActionHelp>
    </div>
  );
}
