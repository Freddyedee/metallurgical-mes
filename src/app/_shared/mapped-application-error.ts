/**
 * Re-exportación web del contrato desacoplado de errores mapeables (WP-0.4).
 *
 * La definición canónica vive en `src/shared/errors/mapped-application-error.ts`
 * para que los módulos de aplicación puedan usarla sin depender de `src/app/`
 * ni violar la regla arquitectónica R1.
 */
export {
  STANDARD_ACTION_ERROR_CODES,
  isStandardActionErrorCode,
  isMappedApplicationError,
  type StandardActionErrorCode,
  type MappedApplicationError,
} from "@/shared/errors/mapped-application-error";
