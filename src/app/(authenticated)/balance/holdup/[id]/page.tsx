import Link from "next/link";

import { Alert } from "@/components/ui/alert";
import { getHoldupComposition } from "@/infrastructure/composition/balance-holdup";
import { sum } from "@/shared/decimal/decimal";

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
      <ResultsPanel result={toResultView(loaded.data, total)} title="Resultado certificado" />
      <CertificateView detail={loaded.data} />
    </div>
  );
}
