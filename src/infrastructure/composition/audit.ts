/**
 * Composition Root del módulo Audit (E6-D36..D42).
 *
 * Conecta exclusivamente el escritor append-only existente; no introduce
 * consulta global de bitácora (reservada para CU-007).
 */
import { getSharedPrismaClient } from "@/infrastructure/database/prisma-client";
import { PrismaAuditWriter } from "@/modules/audit/adapters/outbound/prisma-audit-writer";
import type { AuditWriter } from "@/modules/identity/ports/outbound/audit-writer";

let cachedAuditWriter: AuditWriter | undefined;

export function getAuditWriter(): AuditWriter {
  if (!cachedAuditWriter) {
    cachedAuditWriter = new PrismaAuditWriter(getSharedPrismaClient());
  }
  return cachedAuditWriter;
}
