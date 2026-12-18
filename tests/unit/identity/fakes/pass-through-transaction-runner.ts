import type { TransactionRunner } from "@/modules/identity/ports/outbound/transaction-runner";

/**
 * Doble de prueba explícito pass-through de `TransactionRunner` (E4 D3 / C-E4-03).
 *
 * Exclusivo de `tests/`; nunca debe importarse ni utilizarse en código productivo.
 */
export class PassThroughTransactionRunner implements TransactionRunner {
  async runInTransaction<T>(work: () => Promise<T>): Promise<T> {
    return work();
  }
}
