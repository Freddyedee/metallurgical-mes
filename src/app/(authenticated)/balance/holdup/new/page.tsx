import Link from "next/link";

import { Alert } from "@/components/ui/alert";
import { AccessDeniedPanel } from "@/components/layout/access-denied-panel";
import { getHoldupComposition } from "@/infrastructure/composition/balance-holdup";

import { CircuitDayPicker } from "../_components/circuit-day-picker";
import { HoldupForm } from "../_components/holdup-form";
import { loadForPage, requireSessionId } from "../_lib/load-page";

export const dynamic = "force-dynamic";

export default async function NewHoldupPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ circuit?: string; date?: string }>;
}) {
  const sessionId = await requireSessionId();
  const { circuit, date } = await searchParams;
  const { getFormOptions, prepareHoldup } = getHoldupComposition();
  const options = await loadForPage(() => getFormOptions.execute({ sessionId }));
  if (!options.ok) {
    return <Alert variant="error">{options.message}</Alert>;
  }

  const prepared =
    circuit && date
      ? await loadForPage(() => prepareHoldup.execute({ sessionId, circuitId: circuit, productionDate: date }))
      : null;
  if (prepared && !prepared.ok && prepared.code === "FORBIDDEN") {
    return <AccessDeniedPanel message="Solo el Ingeniero Metalurgista puede certificar cubicaciones." />;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-slate-900">Nueva cubicación</h2>
      <CircuitDayPicker
        circuits={options.data.circuits}
        circuitId={circuit}
        date={date ?? options.data.lastFinishedDate}
        maxDate={options.data.lastFinishedDate}
      />
      {prepared === null ? null : !prepared.ok ? (
        <Alert variant="error">{prepared.message}</Alert>
      ) : prepared.data.existingCertificateId ? (
        <Alert>
          Este corte ya está certificado.{" "}
          <Link className="font-medium underline" href={`/balance/holdup/${prepared.data.existingCertificateId}`}>
            Ver certificado
          </Link>
        </Alert>
      ) : (
        <>
          {prepared.data.isSealed ? (
            <Alert variant="warning">El balance ya está certificado: no se puede emitir este certificado.</Alert>
          ) : null}
          {!prepared.data.allShiftsClosed ? (
            <Alert variant="warning">Hay turnos sin cerrar en este día.</Alert>
          ) : null}
          <HoldupForm key={`${circuit}-${date}`} prepared={prepared.data} />
        </>
      )}
    </div>
  );
}
