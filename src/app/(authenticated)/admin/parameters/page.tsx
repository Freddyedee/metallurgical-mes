export const dynamic = "force-dynamic";

export default async function ParametersPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Módulo M 0.3 · RF-006
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-900">
            Parámetros Operativos Versionados
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Gestión inmutable de revisiones de turnos, periodicidad bihoraria, corte
            diario, umbrales de pérdidas, tolerancias, impurezas y sigmas instrumentales.
          </p>
        </div>
        <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
          Habilitado para desarrollo paralelo
        </span>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h3 className="text-base font-semibold text-slate-900">Alcance del módulo</h3>
        <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-slate-500">Permiso raíz</dt>
            <dd className="mt-0.5 font-mono text-sm text-slate-900">
              configuration.operational_params.view
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Estado</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900">
              Ruta base protegida (Sprint 0 / WP-0.5)
            </dd>
          </div>
        </dl>
        <p className="mt-4 text-sm text-slate-600">
          Esta vista raíz queda lista para la implementación del subsistema y su
          subnavegación interna dentro de{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-xs text-slate-800">
            src/app/(authenticated)/admin/parameters/layout.tsx
          </code>
          .
        </p>
      </section>
    </div>
  );
}
