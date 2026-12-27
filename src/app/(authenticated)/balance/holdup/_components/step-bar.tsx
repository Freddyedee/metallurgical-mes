/** Barra de pasos: el actual se distingue por número, texto y borde, no solo por color. */
export function StepBar({ steps, current }: { readonly steps: ReadonlyArray<string>; readonly current: number }) {
  return (
    <ol aria-label="Pasos" className="flex flex-wrap gap-2 text-sm">
      {steps.map((step, index) => {
        const isCurrent = index === current;
        const done = index < current;
        return (
          <li
            key={step}
            aria-current={isCurrent ? "step" : undefined}
            className={`rounded-md border px-3 py-1.5 ${
              isCurrent
                ? "border-2 border-slate-900 font-semibold text-slate-900"
                : "border-slate-200 text-slate-500"
            }`}
          >
            {done ? "✓" : `${index + 1}.`} {step}
          </li>
        );
      })}
    </ol>
  );
}
