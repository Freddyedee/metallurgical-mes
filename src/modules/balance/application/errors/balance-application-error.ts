/** Error de aplicación mapeable a una respuesta segura de la interfaz (WP-0.4). */
import type {
  MappedApplicationError,
  StandardActionErrorCode,
} from "@/shared/errors/mapped-application-error";

export class BalanceApplicationError extends Error implements MappedApplicationError {
  readonly fieldErrors?: Readonly<Record<string, string>>;

  constructor(
    readonly code: StandardActionErrorCode,
    message: string,
    fieldErrors?: Readonly<Record<string, string>>,
  ) {
    super(message);
    this.name = "BalanceApplicationError";
    if (fieldErrors !== undefined) {
      this.fieldErrors = Object.freeze({ ...fieldErrors });
    }
  }
}
