import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import type { PreparedVessel, ValuableElement } from "@/modules/balance/application/dto/holdup/holdup-dto";

import { readingHelp } from "../_lib/messages";
import { formatDecimal } from "../_lib/number-format";
import { toDecimalString } from "@/shared/decimal/decimal";

import { GradeFields } from "./grade-fields";

const READINGS = [
  { prefix: "bed", key: "bedHeightM", label: "Nivel de cama (m)" },
  { prefix: "density", key: "pulpDensityGPerCm3", label: "Densidad (g/cm³)" },
  { prefix: "solids", key: "solidsPct", label: "Sólidos (%)" },
] as const;

export function VesselFields({
  vessel,
  elements,
  errors,
  gradeHint = "Ley sugerida",
}: {
  readonly vessel: PreparedVessel;
  readonly elements: ReadonlyArray<ValuableElement>;
  readonly errors: Readonly<Record<string, string>>;
  readonly gradeHint?: string;
}) {
  const general = errors[`${vessel.vesselCode}.grades`];
  const help = readingHelp(vessel.geometry);
  return (
    <fieldset className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
      <legend className="px-1 text-sm font-semibold text-slate-900">
        {vessel.vesselCode}
        {vessel.status === "EN_MANTENIMIENTO" ? " · en mantenimiento" : ""}
      </legend>
      <input type="hidden" name="vessel" value={vessel.vesselId} />
      <input type="hidden" name={`code.${vessel.vesselId}`} value={vessel.vesselCode} />
      {vessel.reading === null ? (
        <p className="text-sm text-amber-800">Sin lectura de operación: capture los datos manualmente.</p>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-3">
        {READINGS.map(({ prefix, key, label }) => {
          const name = `${prefix}.${vessel.vesselId}`;
          const error = errors[`${vessel.vesselCode}.${key}`];
          const initial = vessel.reading?.[key];
          return (
            <FormField key={prefix} id={name} label={label} error={error} helperText={help[key]}>
              <Input
                id={name}
                name={name}
                inputMode="decimal"
                invalid={error !== undefined}
                defaultValue={initial ? formatDecimal(toDecimalString(initial)) : ""}
              />
            </FormField>
          );
        })}
      </div>
      {general ? <p role="alert" className="text-xs font-medium text-red-700">{general}</p> : null}
      {elements.map((element) => (
        <GradeFields
          key={element.elementSymbol}
          vesselId={vessel.vesselId}
          element={element}
          hint={gradeHint}
          suggestion={vessel.suggestedGrades.find((item) => item.elementSymbol === element.elementSymbol)}
          error={errors[`${vessel.vesselCode}.grades.${element.elementSymbol}`]}
        />
      ))}
    </fieldset>
  );
}
