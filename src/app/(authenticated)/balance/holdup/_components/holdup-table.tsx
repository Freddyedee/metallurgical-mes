import Link from "next/link";

import type { HoldupSummary } from "@/modules/balance/application/dto/holdup/holdup-dto";

import { formatDecimal } from "../_lib/number-format";

export function HoldupTable({ items }: { readonly items: ReadonlyArray<HoldupSummary> }) {
  if (items.length === 0) {
    return <p className="text-sm text-slate-600">No hay certificados en el rango elegido.</p>;
  }
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs text-slate-500">
          <tr>
            {["Certificado", "Día", "Circuito", "Masa seca (TMS)", "Revisión"].map((title) => (
              <th key={title} className="px-4 py-2">{title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-t border-slate-100">
              <th scope="row" className="px-4 py-2 font-medium">
                <Link className="underline" href={`/balance/holdup/${item.id}`}>{item.code}</Link>
              </th>
              <td className="px-4 py-2">{item.productionDate}</td>
              <td className="px-4 py-2">{item.circuitCode}</td>
              <td className="px-4 py-2">{formatDecimal(item.totalDryMassTms)}</td>
              <td className="px-4 py-2">{item.revision}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
