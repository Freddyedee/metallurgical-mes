import Link from "next/link";

import { canAccessPermission, getAuthenticatedUser } from "@/app/_server/authorization";
import { Alert } from "@/components/ui/alert";
import { getHoldupComposition } from "@/infrastructure/composition/balance-holdup";
import { shiftProductionDate } from "@/modules/balance/domain/holdup/production-day";

import { ActionHelp } from "./_components/action-help";
import { HoldupFilters } from "./_components/holdup-filters";
import { HoldupTable } from "./_components/holdup-table";
import { PageIntro } from "./_components/page-intro";
import { loadForPage, requireSessionId } from "./_lib/load-page";

export const dynamic = "force-dynamic";

const DEFAULT_RANGE_DAYS = 30;

export default async function HoldupListPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ circuit?: string; from?: string; to?: string }>;
}) {
  const sessionId = await requireSessionId();
  const query = await searchParams;
  const { getFormOptions, listHoldups } = getHoldupComposition();
  const options = await loadForPage(() => getFormOptions.execute({ sessionId }));
  if (!options.ok) {
    return <Alert variant="error">{options.message}</Alert>;
  }
  const to = query.to ?? options.data.lastFinishedDate;
  const from = query.from ?? shiftProductionDate(options.data.lastFinishedDate, -DEFAULT_RANGE_DAYS);
  const items = await loadForPage(() =>
    listHoldups.execute({ sessionId, circuitId: query.circuit || undefined, fromDate: from, toDate: to }),
  );
  const user = await getAuthenticatedUser();
  const canCertify = user !== null && canAccessPermission(user.actor, "balance.holdup.certify");

  return (
    <div className="space-y-6">
      <PageIntro title="Cubicación de inventario en tránsito">
        Aquí se certifica cuánto concentrado quedó en los espesadores al cierre de cada día. Pulse el código de un
        certificado para ver su detalle.
      </PageIntro>
      {canCertify ? (
        <ActionHelp id="new-help" help="Registrar las lecturas de un día que todavía no tiene certificado.">
          <Link
            href="/balance/holdup/new"
            aria-describedby="new-help"
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            + Nueva cubicación
          </Link>
        </ActionHelp>
      ) : (
        <p className="text-sm text-slate-600">
          Su rol es de consulta: solo el Ingeniero Metalurgista registra cubicaciones.
        </p>
      )}
      <HoldupFilters circuits={options.data.circuits} circuitId={query.circuit ?? ""} from={from} to={to} />
      {items.ok ? <HoldupTable items={items.data} from={from} to={to} /> : <Alert variant="error">{items.message}</Alert>}
    </div>
  );
}
