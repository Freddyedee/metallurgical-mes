/**
 * Script CLI server-only de ejecución única para el bootstrap del primer `SYSTEM_ADMIN` (E4 D1 / D3, T-ID-42).
 *
 * Variables de entorno efímeras requeridas:
 * - DATABASE_URL (conexión runtime `mes_app`)
 * - BOOTSTRAP_ADMIN_ID
 * - BOOTSTRAP_ADMIN_LOGIN_IDENTIFIER
 * - BOOTSTRAP_ADMIN_EMAIL
 * - BOOTSTRAP_ADMIN_FIRST_NAME
 * - BOOTSTRAP_ADMIN_LAST_NAME
 * - BOOTSTRAP_ADMIN_PASSWORD
 *
 * Uso: npx tsx scripts/bootstrap-admin.ts (o node --experimental-strip-types / tsx).
 */
import { createPrismaClient } from "@/infrastructure/database/prisma-client";
import { PrismaAuditWriter } from "@/modules/audit/adapters/outbound/prisma-audit-writer";
import { bootstrapSystemAdmin } from "@/modules/identity/adapters/outbound/bootstrap-system-admin";
import { PrismaUserRepository } from "@/modules/identity/adapters/outbound/prisma-user-repository";
import { ScryptPrismaCredentialService } from "@/modules/identity/adapters/outbound/scrypt-prisma-credential-service";
import { SystemClock } from "@/modules/identity/adapters/outbound/system-clock";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value || value.length === 0) {
    throw new Error(`Falta la variable de entorno obligatoria: ${name}`);
  }
  return value;
}

async function main(): Promise<void> {
  const prisma = createPrismaClient(requireEnv("DATABASE_URL"));
  try {
    const result = await bootstrapSystemAdmin(
      {
        prisma,
        userRepository: new PrismaUserRepository(prisma),
        credentialService: new ScryptPrismaCredentialService(prisma),
        auditWriter: new PrismaAuditWriter(prisma),
        clock: new SystemClock(),
      },
      {
        id: requireEnv("BOOTSTRAP_ADMIN_ID"),
        loginIdentifier: requireEnv("BOOTSTRAP_ADMIN_LOGIN_IDENTIFIER"),
        email: requireEnv("BOOTSTRAP_ADMIN_EMAIL"),
        firstName: requireEnv("BOOTSTRAP_ADMIN_FIRST_NAME"),
        lastName: requireEnv("BOOTSTRAP_ADMIN_LAST_NAME"),
        password: requireEnv("BOOTSTRAP_ADMIN_PASSWORD"),
      },
    );

    if (result.status === "CREATED") {
      console.log(`Bootstrap completado: SYSTEM_ADMIN inicial creado (${result.userId}).`);
    } else {
      console.log("Bootstrap omitido: ya existe al menos un SYSTEM_ADMIN activo.");
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("Error en bootstrap de SYSTEM_ADMIN:", error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
