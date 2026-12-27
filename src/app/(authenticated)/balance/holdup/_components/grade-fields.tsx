import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { HoldupGradeInput, ValuableElement } from "@/modules/balance/application/dto/holdup/holdup-dto";

import { formatDecimal } from "../_lib/number-format";
import { toDecimalString } from "@/shared/decimal/decimal";

export function GradeFields({
  vesselId,
  element,
  suggestion,
  error,
  hint,
}: {
  readonly vesselId: string;
  readonly element: ValuableElement;
  readonly suggestion: HoldupGradeInput | undefined;
  readonly error: string | undefined;
  readonly hint: string;
}) {
  const key = `${vesselId}.${element.elementSymbol}`;
  const label = `${element.elementSymbol} (${element.unit})`;
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <FormField
        id={`grade.${key}`}
        label={`Ley ${label}`}
        error={error}
        helperText={`${suggestion ? hint : "Opcional"}. De ${formatDecimal(toDecimalString(element.minGrade))} a ${formatDecimal(toDecimalString(element.maxGrade))} ${element.unit}`}
      >
        <Input
          id={`grade.${key}`}
          name={`grade.${key}`}
          inputMode="decimal"
          invalid={error !== undefined}
          defaultValue={suggestion ? formatDecimal(toDecimalString(suggestion.grade)) : ""}
        />
      </FormField>
      <FormField id={`source.${key}`} label={`Origen ${element.elementSymbol}`}>
        <Select id={`source.${key}`} name={`source.${key}`} defaultValue={suggestion?.source ?? "ESTIMADA"}>
          <option value="ESTIMADA">Estimada</option>
          <option value="ENSAYO_UNDERFLOW">Ensayo de underflow</option>
        </Select>
      </FormField>
      <FormField id={`ref.${key}`} label={`Referencia ${element.elementSymbol}`}>
        <Input
          id={`ref.${key}`}
          name={`ref.${key}`}
          maxLength={64}
          placeholder="Opcional"
          defaultValue={suggestion?.assayReference ?? ""}
        />
      </FormField>
    </div>
  );
}
