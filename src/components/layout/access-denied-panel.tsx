import Link from "next/link";
import { Alert } from "@/components/ui/alert";

export interface AccessDeniedPanelProps {
  readonly message?: string;
}

export function AccessDeniedPanel({
  message = "No cuentas con permisos para acceder a esta sección.",
}: AccessDeniedPanelProps) {
  return (
    <section aria-labelledby="access-denied-heading" className="space-y-4">
      <h2 id="access-denied-heading" className="text-xl font-semibold text-slate-900">
        Acceso denegado
      </h2>
      <Alert variant="error">{message}</Alert>
      <div>
        <Link
          href="/"
          className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
        >
          Volver al inicio
        </Link>
      </div>
    </section>
  );
}
