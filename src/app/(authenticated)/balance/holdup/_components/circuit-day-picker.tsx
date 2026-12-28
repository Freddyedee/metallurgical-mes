import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { HoldupFormOptions } from "@/modules/balance/application/dto/holdup/holdup-dto";

/** Formulario GET: elegir el corte no modifica nada. */
export function CircuitDayPicker({
  circuits,
  circuitId,
  date,
  maxDate,
}: {
  readonly circuits: HoldupFormOptions["circuits"];
  readonly circuitId: string | undefined;
  readonly date: string;
  readonly maxDate: string;
}) {
  const initial = circuitId ?? circuits.find((circuit) => circuit.isAvailable)?.id;
  return (
    <form method="get" className="flex flex-wrap items-end gap-4 rounded-lg border border-slate-200 bg-white p-4">
      <FormField id="circuit" label="Circuito">
        <Select id="circuit" name="circuit" defaultValue={initial}>
          {circuits.map((circuit) => (
            <option key={circuit.id} value={circuit.id} disabled={!circuit.isAvailable}>
              {circuit.code} · {circuit.name}
              {circuit.isAvailable ? "" : " (en mantenimiento, no disponible)"}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField id="date" label="Día de producción">
        <Input id="date" name="date" type="date" max={maxDate} defaultValue={date} required />
      </FormField>
      <Button type="submit" variant="secondary">Preparar</Button>
      <p className="basis-full text-sm text-slate-600">
        «Preparar» carga los espesadores y las lecturas disponibles. Solo se ofrecen días ya terminados.
      </p>
    </form>
  );
}
