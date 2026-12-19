import type { SelectHTMLAttributes } from "react";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  readonly invalid?: boolean;
}

export function Select({ invalid = false, className = "", ...props }: SelectProps) {
  const borderClass = invalid
    ? "border-red-500 focus:border-red-600 focus:ring-red-200"
    : "border-slate-300 focus:border-sky-600 focus:ring-sky-200";

  return (
    <select
      aria-invalid={invalid || undefined}
      className={`block w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 disabled:bg-slate-100 disabled:text-slate-500 ${borderClass} ${className}`.trim()}
      {...props}
    />
  );
}
