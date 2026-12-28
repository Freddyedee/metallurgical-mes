import Link from "next/link";

import type { HoldupSummary } from "@/modules/balance/application/dto/holdup/holdup-dto";

import { formatDate } from "../_lib/messages";
import { formatDecimal } from "../_lib/number-format";

export function HoldupTable({
  items,
  from,
  to,
}: {
  readonly items: ReadonlyArray<HoldupSummary>;
  readonly from: string;
  readonly to: string;
}) {
  if (items.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 p-6 text-sm text-slate-700">
        No hay certificados entre el {formatDate(from)} y el {formatDate(to)}. Cambie las fechas o el circuito;
        si el día aún no se ha cubicado, el Ingeniero Metalurgista puede registrarlo con «Nueva cubicación».
      </p>
    );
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
              <td className="px-4 py-2">{formatDate(item.productionDate)}</td>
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
