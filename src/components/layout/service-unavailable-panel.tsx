import { Alert } from "@/components/ui/alert";

export interface ServiceUnavailablePanelProps {
  readonly message?: string;
}

export function ServiceUnavailablePanel({
  message = "El servicio no está disponible en este momento. Intenta nuevamente más tarde.",
}: ServiceUnavailablePanelProps) {
  return (
    <section aria-labelledby="service-unavailable-heading" className="space-y-4">
      <h2 id="service-unavailable-heading" className="text-xl font-semibold text-slate-900">
        Servicio no disponible
      </h2>
      <Alert variant="error">{message}</Alert>
    </section>
  );
}
