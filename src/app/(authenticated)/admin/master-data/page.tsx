export const dynamic = "force-dynamic";

export default async function MasterDataPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Módulo M 0.2 · RF-003 a RF-005
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-900">
            Datos Maestros de Planta
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Administración de minas, choferes, flota, elementos químicos, tipos de
            mineral, reactivos, stockpiles, espesadores, almacenes y circuitos.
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
              master_data.catalog.view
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
            src/app/(authenticated)/admin/master-data/layout.tsx
          </code>
          .
        </p>
      </section>
    </div>
  );
}
