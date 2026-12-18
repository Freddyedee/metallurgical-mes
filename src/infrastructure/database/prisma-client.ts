import { PrismaClient } from "@prisma/client";

/**
 * Fábrica centralizada de PrismaClient para la infraestructura compartida (DA-003, E5).
 *
 * El cliente nunca debe importarse desde dominio ni aplicación.
 * En Next.js desarrollo se reutiliza la instancia global para evitar agotar el pool.
 */
const globalForPrisma = globalThis as unknown as {
  __metallurgicalMesPrisma?: PrismaClient;
};

export function createPrismaClient(databaseUrl?: string): PrismaClient {
  return new PrismaClient(
    databaseUrl
      ? {
          datasources: {
            db: { url: databaseUrl },
          },
        }
      : undefined,
  );
}

export function getSharedPrismaClient(): PrismaClient {
  if (!globalForPrisma.__metallurgicalMesPrisma) {
    globalForPrisma.__metallurgicalMesPrisma = createPrismaClient();
  }
  return globalForPrisma.__metallurgicalMesPrisma;
}
