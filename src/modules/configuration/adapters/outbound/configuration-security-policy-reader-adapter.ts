/**
 * Adaptador de salida de Configuration que satisface el puerto `SecurityPolicyReader`
 * declarado por Identity.
 *
 * Trazabilidad: RF-002 / CU-002, corte mínimo RF-006;
 * DA-002, DA-004, DA-005, DA-006; IDENTITY_ACCESS_DESIGN.md v0.3 §8.1 y §9;
 * Issue #2 (E3.6 — D6, C-02, C-03, C-04, C-06, C-07).
 *
 * - Oculta la revisión interna de control optimista (`SecurityPolicySnapshot.revision`).
 * - Devuelve copias defensivas congeladas de `LockoutPolicyConfig`.
 * - Traduce cualquier fallo o corrupción interna de Configuration al error contractual
 *   `SecurityPolicyUnavailableError` de Identity, evitando propagar errores propios
 *   de Configuration o detalles de infraestructura hacia `Login` (C-06).
 */
import type { LockoutPolicyConfig } from "@/modules/identity/domain/lockout-policy";
import {
  SecurityPolicyUnavailableError,
  type SecurityPolicyReader,
} from "@/modules/identity/ports/outbound/security-policy-reader";
import {
  createSecurityPolicySnapshot,
  type ConfigurationSecurityPolicyReader,
} from "../../ports/outbound/configuration-security-policy-reader";

export class ConfigurationSecurityPolicyReaderAdapter implements SecurityPolicyReader {
  private readonly reader: ConfigurationSecurityPolicyReader;

  constructor(reader: ConfigurationSecurityPolicyReader) {
    this.reader = reader;
  }

  async getLockoutPolicy(): Promise<LockoutPolicyConfig> {
    try {
      const snapshot = createSecurityPolicySnapshot(await this.reader.readCurrent());
      return snapshot.policy;
    } catch {
      throw new SecurityPolicyUnavailableError("La política de seguridad vigente no está disponible");
    }
  }
}
