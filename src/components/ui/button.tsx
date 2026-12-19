import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
}

const VARIANT_CLASSES: Readonly<Record<ButtonVariant, string>> = {
  primary:
    "bg-slate-900 text-white hover:bg-slate-800 border border-slate-900 disabled:bg-slate-400 disabled:border-slate-400",
  secondary:
    "bg-white text-slate-800 hover:bg-slate-100 border border-slate-300 disabled:bg-slate-100 disabled:text-slate-400",
  danger:
    "bg-red-700 text-white hover:bg-red-800 border border-red-700 disabled:bg-red-300 disabled:border-red-300",
  ghost:
    "bg-transparent text-slate-700 hover:bg-slate-100 border border-transparent disabled:text-slate-400",
};

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${className}`.trim()}
      {...props}
    />
  );
}
