import type { ComparisonRow } from "../_lib/comparison-view";

/** Los cambios se marcan con texto y negrita, no solo con color. */
export function ComparisonTable({ rows }: { readonly rows: ReadonlyArray<ComparisonRow> }) {
  return (
    <section aria-label="Comparación" className="overflow-x-auto rounded-lg border border-slate-200 bg-white p-6">
      <h3 className="text-base font-semibold text-slate-900">Antes y después (aún sin guardar)</h3>
      <table className="mt-3 w-full text-left text-sm">
        <thead className="text-xs text-slate-500">
          <tr>
            {["Dato", "Certificado", "Nuevo", "Cambio"].map((title) => (
              <th key={title} className="py-2 pr-4">{title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => (
            <tr key={item.label} className={`border-t border-slate-100 ${item.change ? "bg-amber-50" : ""}`}>
              <th scope="row" className="py-2 pr-4 font-medium">{item.label}</th>
              <td className="py-2 pr-4">{item.before}</td>
              <td className={`py-2 pr-4 ${item.change ? "font-semibold" : ""}`}>{item.after}</td>
              <td className="py-2">{item.change || "Igual"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
