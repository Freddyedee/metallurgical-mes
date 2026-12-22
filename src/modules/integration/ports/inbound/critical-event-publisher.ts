/**
 * Contrato público de emisión de eventos críticos hacia n8n (Bloque 6 / RF-039).
 *
 * Puerto inbound transversal consumido por S1–S4.
 * Contrato estricto: `publish` NUNCA lanza excepciones ni revierte la transacción
 * del llamador ante fallos de logging o entrega externa.
 */
import type { JsonValue } from "@/shared/json/json-value";

export const CRITICAL_EVENT_TYPES = Object.freeze([
  "ENTRY_IMPURITY_ALERT",
  "COMMERCIAL_QUARANTINE",
  "OPERATIONAL_ALERT_CRITICAL",
  "UNEXPLAINED_LOSS_BLOCKED",
  "SHIFT_CLOSED",
  "BALANCE_CERTIFIED",
] as const);

export type CriticalEventType = (typeof CRITICAL_EVENT_TYPES)[number];

export type CriticalEventSourceModule =
  | "identity"
  | "configuration"
  | "master_data"
  | "reception"
  | "operations"
  | "balance"
  | "commercial"
  | "integration";

export interface CriticalEvent {
  readonly eventId: string;
  readonly type: CriticalEventType;
  readonly sourceModule: CriticalEventSourceModule;
  readonly occurredAt: Date;
  readonly payload: Readonly<Record<string, JsonValue>>;
}

export interface CriticalEventPublisher {
  publish(event: CriticalEvent): Promise<void>;
}
