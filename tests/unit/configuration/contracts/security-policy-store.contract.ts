/**
 * Suite contractual reutilizable para adaptadores de `ConfigurationSecurityPolicyReader`
 * y `SecurityPolicyWriter` (E3.6 -> reutilizable en E5 para PostgreSQL).
 *
 * Trazabilidad: Issue #2 (D8, D9, D10, C-01, C-02, C-04, C-05, C-07, C-08);
 * CA-06 y CA-07.
 *
 * Independiente de los detalles internos del doble en memoria y sin introducir
 * frameworks especulativos: recibe únicamente los puertos públicos y ganchos
 * mínimos del arnés de prueba para simular fallos confirmados e inspeccionar
 * los eventos efectivamente confirmados en la bitácora.
 */
import { describe, expect, it } from "vitest";

import {
  SECURITY_POLICY_TARGET_ID,
  type ConfigurationSecurityPolicyReader,
} from "@/modules/configuration/ports/outbound/configuration-security-policy-reader";
import {
  SecurityPolicyConflictError,
  SecurityPolicyPersistenceError,
  type SecurityPolicyChangedAuditEvent,
  type SecurityPolicyWriter,
} from "@/modules/configuration/ports/outbound/security-policy-writer";
import {
  DEFAULT_LOCKOUT_POLICY_CONFIG,
  LockoutPolicyError,
  createLockoutPolicyConfig,
  type LockoutPolicyConfig,
} from "@/modules/identity/domain/lockout-policy";

export interface SecurityPolicyStoreContractHarness {
  readonly reader: ConfigurationSecurityPolicyReader;
  readonly writer: SecurityPolicyWriter;
  readCommittedAuditEvents(): Promise<readonly SecurityPolicyChangedAuditEvent[]>;
  simulateNextPolicyWriteFailure(): void;
  simulateNextAuditWriteFailure(): void;
  simulateNextConfirmedCommitFailure(): void;
}

const T0 = new Date("2026-12-17T18:00:00.000Z");
const T1 = new Date("2026-12-17T18:05:00.000Z");
const T2 = new Date("2026-12-17T18:10:00.000Z");

export function describeSecurityPolicyStoreContract(
  adapterName: string,
  createHarness: () => Promise<SecurityPolicyStoreContractHarness> | SecurityPolicyStoreContractHarness,
): void {
  describe(`Contrato SecurityPolicyStore (${adapterName}) — D8, D10, C-01..C-05, C-08`, () => {
    it("expone la política predeterminada inicial con una revisión opaca no vacía y sin eventos previos", async () => {
      const harness = await createHarness();

      const initial = await harness.reader.readCurrent();

      expect(initial.policy).toEqual(DEFAULT_LOCKOUT_POLICY_CONFIG);
      expect(typeof initial.revision).toBe("string");
      expect(initial.revision.trim().length).toBeGreaterThan(0);
      expect(await harness.readCommittedAuditEvents()).toEqual([]);
    });

    it("confirma conjuntamente nueva política, cambio de revisión opaca y evento exacto SECURITY_POLICY_CHANGED (C-01, C-04)", async () => {
      const harness = await createHarness();
      const initial = await harness.reader.readCurrent();
      const nextPolicy = createLockoutPolicyConfig({
        maxFailedAttempts: 3,
        lockoutDurationMinutes: 30,
      });

      const committed = await harness.writer.commitChange({
        expectedCurrent: initial,
        nextPolicy,
        audit: {
          occurredAt: T0,
          actorId: "admin-001",
          actorRole: "SYSTEM_ADMIN",
          reason: "Endurecimiento preventivo de acceso a planta",
        },
      });

      expect(committed.policy).toEqual(nextPolicy);
      expect(committed.revision).not.toBe(initial.revision);
      expect(committed.revision.trim().length).toBeGreaterThan(0);

      const persisted = await harness.reader.readCurrent();
      expect(persisted).toEqual(committed);

      const events = await harness.readCommittedAuditEvents();
      expect(events).toHaveLength(1);
      expect(events[0]).toEqual({
        occurredAt: T0,
        actorId: "admin-001",
        actorRole: "SYSTEM_ADMIN",
        category: "TECHNICAL_GOVERNANCE_AND_MASTER_DATA",
        module: "configuration",
        action: "SECURITY_POLICY_CHANGED",
        targetId: SECURITY_POLICY_TARGET_ID,
        previousValue: {
          maxFailedAttempts: 5,
          lockoutDurationMinutes: 15,
        },
        newValue: {
          maxFailedAttempts: 3,
          lockoutDurationMinutes: 30,
        },
        reason: "Endurecimiento preventivo de acceso a planta",
      });
    });

    it.each([
      {
        label: "fallo de escritura de política",
        trigger: (harness: SecurityPolicyStoreContractHarness) =>
          harness.simulateNextPolicyWriteFailure(),
      },
      {
        label: "fallo de escritura de auditoría",
        trigger: (harness: SecurityPolicyStoreContractHarness) =>
          harness.simulateNextAuditWriteFailure(),
      },
      {
        label: "fallo confirmado durante la confirmación",
        trigger: (harness: SecurityPolicyStoreContractHarness) =>
          harness.simulateNextConfirmedCommitFailure(),
      },
    ])(
      "conserva política, revisión e historial previos sin efectos parciales ni eventos falsos ante $label (D5, C-05)",
      async ({ trigger }) => {
        const harness = await createHarness();
        const initial = await harness.reader.readCurrent();

        // Primera modificación válida para comprobar que el historial previo también se preserva intacto.
        const baselineCommitted = await harness.writer.commitChange({
          expectedCurrent: initial,
          nextPolicy: createLockoutPolicyConfig({
            maxFailedAttempts: 4,
            lockoutDurationMinutes: 20,
          }),
          audit: {
            occurredAt: T0,
            actorId: "admin-001",
            actorRole: "SYSTEM_ADMIN",
            reason: "Ajuste inicial aprobado",
          },
        });

        trigger(harness);

        await expect(
          harness.writer.commitChange({
            expectedCurrent: baselineCommitted,
            nextPolicy: createLockoutPolicyConfig({
              maxFailedAttempts: 8,
              lockoutDurationMinutes: 45,
            }),
            audit: {
              occurredAt: T1,
              actorId: "admin-002",
              actorRole: "SYSTEM_ADMIN",
              reason: "Cambio que no debe confirmarse",
            },
          }),
        ).rejects.toSatisfy(
          (error: unknown) =>
            error instanceof SecurityPolicyPersistenceError &&
            error.kind === "CONFIRMED_FAILURE",
        );

        const afterFailure = await harness.reader.readCurrent();
        expect(afterFailure.policy).toEqual(baselineCommitted.policy);
        expect(afterFailure.revision).toBe(baselineCommitted.revision);

        const events = await harness.readCommittedAuditEvents();
        expect(events).toHaveLength(1);
        expect(events[0]?.actorId).toBe("admin-001");
        expect(events[0]?.newValue).toEqual({
          maxFailedAttempts: 4,
          lockoutDurationMinutes: 20,
        });
      },
    );

    it("detecta conflictos sobre revisiones obsoletas y conserva el estado vigente más reciente (C-04)", async () => {
      const harness = await createHarness();
      const staleRead = await harness.reader.readCurrent();

      const latestCommitted = await harness.writer.commitChange({
        expectedCurrent: staleRead,
        nextPolicy: createLockoutPolicyConfig({
          maxFailedAttempts: 6,
          lockoutDurationMinutes: 25,
        }),
        audit: {
          occurredAt: T0,
          actorId: "admin-1",
          actorRole: "SYSTEM_ADMIN",
          reason: "Primera actualización concurrente",
        },
      });

      await expect(
        harness.writer.commitChange({
          expectedCurrent: staleRead,
          nextPolicy: createLockoutPolicyConfig({
            maxFailedAttempts: 9,
            lockoutDurationMinutes: 50,
          }),
          audit: {
            occurredAt: T1,
            actorId: "admin-2",
            actorRole: "SYSTEM_ADMIN",
            reason: "Actualización sobre lectura obsoleta",
          },
        }),
      ).rejects.toBeInstanceOf(SecurityPolicyConflictError);

      const currentAfterConflict = await harness.reader.readCurrent();
      expect(currentAfterConflict).toEqual(latestCommitted);
      expect(await harness.readCommittedAuditEvents()).toHaveLength(1);
    });

    it("rechaza una política inválida recibida directamente por SecurityPolicyWriter sin alterar política, revisión ni historial de auditoría", async () => {
      const harness = await createHarness();
      const initial = await harness.reader.readCurrent();

      const baselineCommitted = await harness.writer.commitChange({
        expectedCurrent: initial,
        nextPolicy: createLockoutPolicyConfig({
          maxFailedAttempts: 4,
          lockoutDurationMinutes: 20,
        }),
        audit: {
          occurredAt: T0,
          actorId: "admin-001",
          actorRole: "SYSTEM_ADMIN",
          reason: "Línea base previa válida",
        },
      });

      const invalidPolicyPayload = {
        maxFailedAttempts: 2,
        lockoutDurationMinutes: 99,
      } as LockoutPolicyConfig;

      await expect(
        harness.writer.commitChange({
          expectedCurrent: baselineCommitted,
          nextPolicy: invalidPolicyPayload,
          audit: {
            occurredAt: T1,
            actorId: "admin-002",
            actorRole: "SYSTEM_ADMIN",
            reason: "Intento directo al puerto con política fuera de límites",
          },
        }),
      ).rejects.toSatisfy(
        (error: unknown) =>
          error instanceof LockoutPolicyError && error.code === "INVALID_SECURITY_POLICY",
      );

      const afterInvalidAttempt = await harness.reader.readCurrent();
      expect(afterInvalidAttempt.policy).toEqual(baselineCommitted.policy);
      expect(afterInvalidAttempt.revision).toBe(baselineCommitted.revision);

      const events = await harness.readCommittedAuditEvents();
      expect(events).toHaveLength(1);
      expect(events[0]?.actorId).toBe("admin-001");
      expect(events[0]?.newValue).toEqual({
        maxFailedAttempts: 4,
        lockoutDurationMinutes: 20,
      });
    });

    it("detecta el problema ABA (A -> B -> A) mediante la revisión opaca y evita sobrescribir el estado reciente (C-04, C-08)", async () => {
      const harness = await createHarness();
      const snapshotA1 = await harness.reader.readCurrent(); // A = (5, 15), rev 1

      const snapshotB = await harness.writer.commitChange({
        expectedCurrent: snapshotA1,
        nextPolicy: createLockoutPolicyConfig({
          maxFailedAttempts: 3,
          lockoutDurationMinutes: 40,
        }),
        audit: {
          occurredAt: T0,
          actorId: "admin-1",
          actorRole: "SYSTEM_ADMIN",
          reason: "Transición A -> B",
        },
      });

      const snapshotA2 = await harness.writer.commitChange({
        expectedCurrent: snapshotB,
        nextPolicy: createLockoutPolicyConfig({
          maxFailedAttempts: 5,
          lockoutDurationMinutes: 15,
        }),
        audit: {
          occurredAt: T1,
          actorId: "admin-2",
          actorRole: "SYSTEM_ADMIN",
          reason: "Transición B -> A con nueva revisión",
        },
      });

      // Los valores de política volvieron a coincidir con A1, pero la revisión cambió.
      expect(snapshotA2.policy).toEqual(snapshotA1.policy);
      expect(snapshotA2.revision).not.toBe(snapshotA1.revision);

      await expect(
        harness.writer.commitChange({
          expectedCurrent: snapshotA1,
          nextPolicy: createLockoutPolicyConfig({
            maxFailedAttempts: 10,
            lockoutDurationMinutes: 60,
          }),
          audit: {
            occurredAt: T2,
            actorId: "admin-stale",
            actorRole: "SYSTEM_ADMIN",
            reason: "Escritura tardía basada en A1 antes del ciclo ABA",
          },
        }),
      ).rejects.toBeInstanceOf(SecurityPolicyConflictError);

      const currentAfterAba = await harness.reader.readCurrent();
      expect(currentAfterAba).toEqual(snapshotA2);

      const events = await harness.readCommittedAuditEvents();
      expect(events).toHaveLength(2);
      expect(events.map((e) => e.actorId)).toEqual(["admin-1", "admin-2"]);
    });

    it("aísla referencias mutables de políticas, instantáneas, arreglos de eventos y objetos Date al almacenar y recuperar (C-02)", async () => {
      const harness = await createHarness();
      const initial = await harness.reader.readCurrent();

      const mutableDate = new Date("2026-12-17T19:30:00.000Z");
      const originalMs = mutableDate.getTime();
      const mutableNextPolicy = {
        maxFailedAttempts: 7,
        lockoutDurationMinutes: 35,
      };

      const committed = await harness.writer.commitChange({
        expectedCurrent: initial,
        nextPolicy: mutableNextPolicy,
        audit: {
          occurredAt: mutableDate,
          actorId: "admin-001",
          actorRole: "SYSTEM_ADMIN",
          reason: "Prueba de aislamiento de referencias",
        },
      });

      // Mutar las entradas originales después del commit no altera el estado almacenado.
      mutableDate.setTime(0);
      mutableNextPolicy.maxFailedAttempts = 999;
      mutableNextPolicy.lockoutDurationMinutes = -10;

      expect(Object.isFrozen(committed)).toBe(true);
      expect(Object.isFrozen(committed.policy)).toBe(true);
      expect(committed.policy).not.toBe(committed.policy);

      const eventsFirstRead = await harness.readCommittedAuditEvents();
      expect(Object.isFrozen(eventsFirstRead)).toBe(true);
      const firstEvent = eventsFirstRead[0]!;
      expect(Object.isFrozen(firstEvent)).toBe(true);
      expect(Object.isFrozen(firstEvent.previousValue)).toBe(true);
      expect(Object.isFrozen(firstEvent.newValue)).toBe(true);

      // Mutar la instancia Date devuelta por occurredAt no altera futuras lecturas del mismo evento ni del almacén.
      firstEvent.occurredAt.setTime(0);
      expect(firstEvent.occurredAt.getTime()).toBe(originalMs);

      const persisted = await harness.reader.readCurrent();
      expect(persisted.policy).toEqual({
        maxFailedAttempts: 7,
        lockoutDurationMinutes: 35,
      });

      const eventsSecondRead = await harness.readCommittedAuditEvents();
      expect(eventsSecondRead[0]?.occurredAt.getTime()).toBe(originalMs);
      expect(eventsSecondRead[0]?.newValue).toEqual({
        maxFailedAttempts: 7,
        lockoutDurationMinutes: 35,
      });
    });
  });
}
