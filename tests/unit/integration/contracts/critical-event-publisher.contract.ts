/**
 * Suite contractual reutilizable para `CriticalEventPublisher` (Bloque 6 / RF-039).
 */
import { describe, expect, it } from "vitest";
import {
  CRITICAL_EVENT_TYPES,
  type CriticalEventPublisher,
} from "@/modules/integration/ports/inbound/critical-event-publisher";

export interface CriticalEventPublisherContractHarness {
  readonly publisher: CriticalEventPublisher;
  readonly failingPublisher: CriticalEventPublisher;
  readonly getRecordedEntries: () => readonly string[];
}

export function runCriticalEventPublisherContractSuite(
  adapterName: string,
  createHarness: () =>
    | Promise<CriticalEventPublisherContractHarness>
    | CriticalEventPublisherContractHarness,
): void {
  describe(`Contrato CriticalEventPublisher (${adapterName})`, () => {
    it("publica los 6 tipos oficiales de eventos críticos sin lanzar", async () => {
      const harness = await createHarness();

      for (let i = 0; i < CRITICAL_EVENT_TYPES.length; i += 1) {
        const type = CRITICAL_EVENT_TYPES[i]!;
        await expect(
          harness.publisher.publish({
            eventId: `00000000-0000-4000-8000-00000000000${i + 1}`,
            type,
            sourceModule: "operations",
            occurredAt: new Date("2026-12-20T12:00:00.000Z"),
            payload: { code: "CIR-FLOT-01", sequence: i + 1 },
          }),
        ).resolves.toBeUndefined();
      }

      const entries = harness.getRecordedEntries();
      expect(entries).toHaveLength(CRITICAL_EVENT_TYPES.length);
      for (const type of CRITICAL_EVENT_TYPES) {
        expect(entries.some((entry) => entry.includes(type))).toBe(true);
      }
    });

    it("nunca lanza excepciones aunque el logger o transporte interno falle (RF-039)", async () => {
      const harness = await createHarness();

      await expect(
        harness.failingPublisher.publish({
          eventId: "00000000-0000-4000-8000-000000000099",
          type: "UNEXPLAINED_LOSS_BLOCKED",
          sourceModule: "balance",
          occurredAt: new Date("2026-12-21T10:00:00.000Z"),
          payload: { circuitCode: "CIR-FLOT-01", residualPct: "3.2500" },
        }),
      ).resolves.toBeUndefined();
    });
  });
}
