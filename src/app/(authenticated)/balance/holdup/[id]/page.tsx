import Link from "next/link";

import { canAccessPermission, getAuthenticatedUser } from "@/app/_server/authorization";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { getHoldupComposition } from "@/infrastructure/composition/balance-holdup";
import { sum } from "@/shared/decimal/decimal";

import { ActionHelp } from "../_components/action-help";
import { CertificateView } from "../_components/certificate-view";
import { PageIntro } from "../_components/page-intro";
import { ResultsPanel } from "../_components/results-panel";
import { loadForPage, requireSessionId } from "../_lib/load-page";
import { STATUS_LABEL, formatDate } from "../_lib/messages";
import { toResultView } from "../_lib/result-view";

export const dynamic = "force-dynamic";

export default async function HoldupDetailPage({ params }: { readonly params: Promise<{ id: string }> }) {
  const sessionId = await requireSessionId();
  const { id } = await params;
  const { getHoldup } = getHoldupComposition();
  const loaded = await loadForPage(() => getHoldup.execute({ sessionId, certificateId: id }));
  if (!loaded.ok) {
    return <Alert variant="error">{loaded.message}</Alert>;
  }
  const { certificate, isSealed } = loaded.data;
  const user = await getAuthenticatedUser();
  const canCorrect = user !== null && canAccessPermission(user.actor, "balance.holdup.certify");
  const total = sum(certificate.vessels.map((vessel) => vessel.dryMassTms));

  return (
    <div className="space-y-6">
      <div>
        <Link href="/balance/holdup" className="text-sm underline">Volver a la lista</Link>
        <div className="mt-2">
          <PageIntro title={certificate.code}>
            {certificate.circuitCode} · día {formatDate(certificate.productionDate)} · revisión{" "}
            {certificate.revision} · {STATUS_LABEL}
          </PageIntro>
        </div>
      </div>
      {isSealed ? (
        <Alert variant="warning">El balance está certificado: este certificado ya no se puede corregir.</Alert>
      ) : null}
      {canCorrect ? (
        <ActionHelp
          id="correct-help"
          help={
            isSealed
              ? "Desactivado: el balance ya está certificado y el certificado queda fijo."
              : "Para cambiar un dato mal anotado. Pide un motivo y queda auditado."
          }
        >
          {isSealed ? (
            <Button variant="secondary" disabled aria-describedby="correct-help">Corregir certificado</Button>
          ) : (
            <Link
              href={`/balance/holdup/${certificate.id}/edit`}
              aria-describedby="correct-help"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100"
            >
              Corregir certificado
            </Link>
          )}
        </ActionHelp>
      ) : null}
      <ResultsPanel result={toResultView(loaded.data, total)} title="Resultado certificado" />
      <CertificateView detail={loaded.data} />
    </div>
  );
}
