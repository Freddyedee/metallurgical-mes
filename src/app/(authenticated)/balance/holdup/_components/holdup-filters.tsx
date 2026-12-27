import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { HoldupFormOptions } from "@/modules/balance/application/dto/holdup/holdup-dto";

export function HoldupFilters({
  circuits,
  circuitId,
  from,
  to,
}: {
  readonly circuits: HoldupFormOptions["circuits"];
  readonly circuitId: string;
  readonly from: string;
  readonly to: string;
}) {
  return (
    <form method="get" className="flex flex-wrap items-end gap-4 rounded-lg border border-slate-200 bg-white p-4">
      <FormField id="circuit" label="Circuito">
        <Select id="circuit" name="circuit" defaultValue={circuitId}>
          <option value="">Todos</option>
          {circuits.map((circuit) => (
            <option key={circuit.id} value={circuit.id}>{circuit.code}</option>
          ))}
        </Select>
      </FormField>
      <FormField id="from" label="Desde">
        <Input id="from" name="from" type="date" defaultValue={from} required />
      </FormField>
      <FormField id="to" label="Hasta">
        <Input id="to" name="to" type="date" defaultValue={to} required />
      </FormField>
      <Button type="submit" variant="secondary">Filtrar</Button>
    </form>
  );
}
