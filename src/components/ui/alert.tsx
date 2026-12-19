import type { ReactNode } from "react";

export type AlertVariant = "info" | "success" | "warning" | "error";

export interface AlertProps {
  readonly variant?: AlertVariant;
  readonly title?: string;
  readonly children: ReactNode;
  readonly className?: string;
}

const VARIANT_CLASSES: Readonly<Record<AlertVariant, string>> = {
  info: "border-sky-200 bg-sky-50 text-sky-900",
  success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
  error: "border-red-200 bg-red-50 text-red-900",
};

export function Alert({
  variant = "info",
  title,
  children,
  className = "",
}: AlertProps) {
  const role = variant === "error" || variant === "warning" ? "alert" : "status";

  return (
    <div
      role={role}
      className={`rounded-md border px-4 py-3 text-sm ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {title ? <p className="font-semibold mb-0.5">{title}</p> : null}
      <div>{children}</div>
    </div>
  );
}
