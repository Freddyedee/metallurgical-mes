import { AsyncLocalStorage } from "node:async_hooks";
import type { Prisma, PrismaClient } from "@prisma/client";

export type PrismaClientLike = PrismaClient | Prisma.TransactionClient;

const transactionStorage = new AsyncLocalStorage<Prisma.TransactionClient>();

/**
 * Ejecuta `work` propagando un cliente transaccional `tx` mediante AsyncLocalStorage (E4 D3).
 */
export function runWithTransactionClient<T>(
  tx: Prisma.TransactionClient,
  work: () => Promise<T>,
): Promise<T> {
  return transactionStorage.run(tx, work);
}

/**
 * Devuelve el `TransactionClient` activo si la ejecución actual ocurre dentro
 * de `TransactionRunner.runInTransaction()`; de lo contrario devuelve el `PrismaClient` raíz.
 */
export function getActivePrismaClient(rootClient: PrismaClient): PrismaClientLike {
  return transactionStorage.getStore() ?? rootClient;
}

/** Indica si existe una transacción Prisma activa en el contexto asíncrono actual. */
export function hasActiveTransaction(): boolean {
  return transactionStorage.getStore() !== undefined;
}
