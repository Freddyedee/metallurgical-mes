/**
 * Puerto de salida para verificación de credenciales sin exponer secretos al núcleo.
 *
 * Trazabilidad: RF-002 / CU-002 (I-09); DA-005, DA-006;
 * IDENTITY_ACCESS_DESIGN.md v0.3 §9 y §9.1; IDENTITY_IMPLEMENTATION_PLAN.md §8.
 *
 * El núcleo nunca conoce hashes, sales ni algoritmos criptográficos; la
 * implementación real corresponderá al adaptador seleccionado en E4.
 */
export interface CredentialService {
  verifyPassword(userId: string, plainPassword: string): Promise<boolean>;
}
