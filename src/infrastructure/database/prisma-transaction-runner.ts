import type { PrismaClient } from "@prisma/client";
import type { TransactionRunner } from "@/modules/identity/ports/outbound/transaction-runner";
import { hasActiveTransaction, runWithTransactionClient } from "./prisma-transaction-context";

export type { TransactionRunner };

/**
 * Adaptador PostgreSQL/Prisma de `TransactionRunner` (E4 D3 / C-E4-03).
 *
 * Propaga el `TransactionClient` mediante `AsyncLocalStorage` hacia todos los
 * adaptadores PostgreSQL que se invoquen dentro de `work`.
 * Si ya existe una transacción activa en el mismo flujo asíncrono, la reutiliza
 * para evitar transacciones anidadas accidentales.
 */
export class PrismaTransactionRunner implements TransactionRunner {
  constructor(private readonly prisma: PrismaClient) {}

  async runInTransaction<T>(work: () => Promise<T>): Promise<T> {
    if (hasActiveTransaction()) {
      return work();
    }

    return this.prisma.$transaction(async (tx) => runWithTransactionClient(tx, work));
  }
}
