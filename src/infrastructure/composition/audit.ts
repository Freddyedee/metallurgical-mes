/**
 * Composition Root del módulo Audit (E6-D36..D42, WP-0.2).
 *
 * Expone el puerto transversal append-only `AuditWriter` para todos los módulos;
 * no introduce consulta global de bitácora (reservada para CU-007).
 */
import { getSharedPrismaClient } from "@/infrastructure/database/prisma-client";
import { PrismaAuditWriter } from "@/modules/audit/adapters/outbound/prisma-audit-writer";
import type { AuditWriter } from "@/modules/audit/ports/inbound/audit-writer";

let cachedAuditWriter: AuditWriter | undefined;

export function getAuditWriter(): AuditWriter {
  if (!cachedAuditWriter) {
    cachedAuditWriter = new PrismaAuditWriter(getSharedPrismaClient());
  }
  return cachedAuditWriter;
}
