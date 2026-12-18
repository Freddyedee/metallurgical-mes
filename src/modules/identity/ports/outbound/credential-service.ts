/**
 * Puerto de salida para provisión y verificación de credenciales sin exponer secretos al núcleo.
 *
 * Trazabilidad: RF-001 / CU-001, RF-002 / CU-002 (I-09); DA-005, DA-006;
 * IDENTITY_ACCESS_DESIGN.md v0.3 §9 y §9.1; IDENTITY_TECHNICAL_DECISIONS_E4.md (D1 / C-E4-01, C-E4-02).
 *
 * El núcleo nunca conoce hashes, sales ni algoritmos criptográficos.
 */
export interface CredentialService {
  provisionPassword(userId: string, plainPassword: string): Promise<void>;
  verifyPassword(userId: string, plainPassword: string): Promise<boolean>;
  verifyAgainstDummy?(plainPassword: string): Promise<void>;
}
