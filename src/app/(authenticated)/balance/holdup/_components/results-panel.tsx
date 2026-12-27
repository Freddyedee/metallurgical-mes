import { GLOSSARY } from "../_lib/messages";
import type { ResultView } from "../_lib/result-view";
import { ThickenerDiagram } from "./thickener-diagram";

export function ResultsPanel({ result, title }: { readonly result: ResultView; readonly title: string }) {
  return (
    <section aria-label={title} className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-slate-500">
            <tr>
              <th className="py-2 pr-4">Espesador</th>
              <th className="py-2 pr-4">Volumen (m³)</th>
              <th className="py-2 pr-4">Masa seca (TMS)</th>
              <th className="py-2">Metal fino</th>
            </tr>
          </thead>
          <tbody>
            {result.vessels.map((vessel) => (
              <tr key={vessel.vesselCode} className="border-t border-slate-100">
                <th scope="row" className="py-2 pr-4 font-medium">{vessel.vesselCode}</th>
                <td className="py-2 pr-4">{vessel.volume}</td>
                <td className="py-2 pr-4">{vessel.dryMass}</td>
                <td className="py-2">{vessel.metals.join(" · ") || "No registrado"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-6">
        {result.vessels.map((vessel) => (
          <ThickenerDiagram
            key={vessel.vesselCode}
            shape={vessel.shape}
            caption={`${vessel.vesselCode}: ${vessel.volume} m³, ${vessel.dryMass} TMS`}
          />
        ))}
      </div>
      <dl className="grid gap-4 sm:grid-cols-2 text-sm">
        <div>
          <dt className="text-xs font-medium text-slate-500">Masa seca total</dt>
          <dd className="text-lg font-semibold text-slate-900">{result.totalTms} TMS</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-slate-500">Variación de inventario (ΔI)</dt>
          <dd className="text-lg font-semibold text-slate-900">{result.variation.tms}</dd>
          {result.variation.metals.map((line) => (
            <dd key={line} className="text-slate-600">{line}</dd>
          ))}
        </div>
      </dl>
      <p className="text-xs text-slate-500">{GLOSSARY}</p>
    </section>
  );
}
