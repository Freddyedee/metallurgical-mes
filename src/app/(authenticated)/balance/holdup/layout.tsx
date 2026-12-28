import Link from "next/link";
import type { ReactNode } from "react";

/** Navegación interna de la cubicación. El permiso lo exige el diseño del módulo `balance`. */
export default function HoldupLayout({ children }: { readonly children: ReactNode }) {
  return (
    <div className="space-y-6">
      <nav aria-label="Balance metalúrgico" className="flex gap-4 border-b border-slate-200 pb-2 text-sm">
        <Link href="/balance" className="font-medium text-slate-700 hover:underline">Balance</Link>
        <Link href="/balance/holdup" className="font-medium text-slate-700 hover:underline">Cubicación WIP</Link>
      </nav>
      {children}
    </div>
  );
}
