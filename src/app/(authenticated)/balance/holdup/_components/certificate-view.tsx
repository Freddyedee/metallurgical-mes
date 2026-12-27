import type { HoldupDetail } from "@/modules/balance/application/dto/holdup/holdup-dto";

import { formatDecimal } from "../_lib/number-format";

const SOURCE_LABELS = { ESTIMADA: "Estimada", ENSAYO_UNDERFLOW: "Ensayo de underflow" } as const;

/** Lecturas y leyes usadas. D5-2: se listan todos los metales, registrados o no. */
export function CertificateView({ detail }: { readonly detail: HoldupDetail }) {
  return (
    <div className="space-y-4">
      {detail.certificate.vessels.map((vessel) => {
        const symbols = new Set([
          ...detail.elements.map((element) => element.elementSymbol),
          ...vessel.grades.map((grade) => grade.elementSymbol),
        ]);
        const { bedHeightM, pulpDensityGPerCm3, solidsPct } = vessel.reading;
        return (
          <section key={vessel.vesselId} className="rounded-lg border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="text-base font-semibold text-slate-900">{vessel.vesselCode}</h3>
            <p className="text-sm text-slate-700">
              Nivel de cama {formatDecimal(bedHeightM)} m · Densidad{" "}
              {pulpDensityGPerCm3 ? `${formatDecimal(pulpDensityGPerCm3)} g/cm³` : "no medida"} · Sólidos{" "}
              {solidsPct ? `${formatDecimal(solidsPct)} %` : "no medidos"} · Diámetro{" "}
              {formatDecimal(vessel.geometry.diameterM)} m
            </p>
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-slate-500">
                <tr>
                  {["Metal", "Ley", "Origen", "Referencia"].map((title) => (
                    <th key={title} className="py-2 pr-4">{title}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...symbols].map((symbol) => {
                  const grade = vessel.grades.find((item) => item.elementSymbol === symbol);
                  return (
                    <tr key={symbol} className="border-t border-slate-100">
                      <th scope="row" className="py-2 pr-4 font-medium">{symbol}</th>
                      <td className="py-2 pr-4">
                        {grade ? `${formatDecimal(grade.grade)} ${grade.unit}` : "No registrado"}
                      </td>
                      <td className="py-2 pr-4">{grade ? SOURCE_LABELS[grade.source] : "—"}</td>
                      <td className="py-2">{grade?.assayReference ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        );
      })}
    </div>
  );
}
