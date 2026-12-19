import type { TextareaHTMLAttributes } from "react";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  readonly invalid?: boolean;
}

export function Textarea({ invalid = false, className = "", ...props }: TextareaProps) {
  const borderClass = invalid
    ? "border-red-500 focus:border-red-600 focus:ring-red-200"
    : "border-slate-300 focus:border-sky-600 focus:ring-sky-200";

  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={`block w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:bg-slate-100 disabled:text-slate-500 ${borderClass} ${className}`.trim()}
      {...props}
    />
  );
}
