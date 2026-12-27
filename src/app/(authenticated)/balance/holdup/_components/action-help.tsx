import type { ReactNode } from "react";

/** Un botón con su explicación al lado; si está desactivado, aquí va el motivo. */
export function ActionHelp({
  id,
  help,
  children,
}: {
  readonly id: string;
  readonly help: ReactNode;
  readonly children: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {children}
      <p id={id} className="text-sm text-slate-600">{help}</p>
    </div>
  );
}
