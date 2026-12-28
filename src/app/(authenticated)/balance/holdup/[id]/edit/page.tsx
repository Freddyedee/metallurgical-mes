import Link from "next/link";

import { canAccessPermission, getAuthenticatedUser } from "@/app/_server/authorization";
import { AccessDeniedPanel } from "@/components/layout/access-denied-panel";
import { Alert } from "@/components/ui/alert";
import { getHoldupComposition } from "@/infrastructure/composition/balance-holdup";

import { CorrectionForm } from "../../_components/correction-form";
import { PageIntro } from "../../_components/page-intro";
import { loadForPage, requireSessionId } from "../../_lib/load-page";
import { toCorrectionFields } from "../../_lib/correction-fields";
import { formatDate } from "../../_lib/messages";

export const dynamic = "force-dynamic";

export default async function CorrectHoldupPage({ params }: { readonly params: Promise<{ id: string }> }) {
  const sessionId = await requireSessionId();
  const { id } = await params;
  const user = await getAuthenticatedUser();
  if (user === null || !canAccessPermission(user.actor, "balance.holdup.certify")) {
    return <AccessDeniedPanel message="Solo el Ingeniero Metalurgista puede corregir certificados." />;
  }
  const { getHoldup } = getHoldupComposition();
  const loaded = await loadForPage(() => getHoldup.execute({ sessionId, certificateId: id }));
  if (!loaded.ok) {
    return <Alert variant="error">{loaded.message}</Alert>;
  }
  const { certificate, isSealed } = loaded.data;

  return (
    <div className="space-y-6">
      <PageIntro title={`Corregir ${certificate.code}`}>
        Cambie solo lo que se anotó mal en el día {formatDate(certificate.productionDate)} de{" "}
        {certificate.circuitCode}. El circuito y el día no se pueden cambiar.
      </PageIntro>
      {isSealed ? (
        <Alert variant="warning">
          Bloquea: el balance está certificado y este certificado ya no se puede corregir.{" "}
          <Link href={`/balance/holdup/${id}`} className="underline">Volver al certificado</Link>
        </Alert>
      ) : (
        <CorrectionForm
          key={certificate.revision}
          certificateId={certificate.id}
          revision={certificate.revision}
          {...toCorrectionFields(loaded.data)}
        />
      )}
    </div>
  );
}
