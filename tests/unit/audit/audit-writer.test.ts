import { describe, expect, it } from "vitest";
import {
  AUDIT_CATEGORIES,
  AUDIT_MODULES,
  isAuditCategory,
  isAuditModule,
  type AuditWriter,
} from "@/modules/audit/ports/inbound/audit-writer";
import { IdentityAuditWriterAdapter } from "@/modules/identity/adapters/outbound/identity-audit-writer-adapter";
import { InMemoryAuditWriter } from "./fakes/in-memory-audit-writer";

const T0 = new Date("2026-12-21T16:00:00.000Z");

describe("Puerto transversal AuditWriter (RF-007, WP-0.2)", () => {
  it("expone exactamente las 4 categorías oficiales verificadas en V3 y los 8 módulos", () => {
    expect(AUDIT_CATEGORIES).toEqual([
      "SECURITY_AND_ACCESS",
      "TECHNICAL_GOVERNANCE_AND_MASTER_DATA",
      "OPERATIONAL_AND_METALLURGICAL",
      "COMMERCIAL_AND_STRATEGIC_EXCEPTIONS",
    ]);

    for (const category of AUDIT_CATEGORIES) {
      expect(isAuditCategory(category)).toBe(true);
    }
    expect(isAuditCategory("MASTER_DATA_AND_CONFIG")).toBe(false);
    expect(isAuditCategory("UNKNOWN")).toBe(false);
    expect(isAuditCategory(null)).toBe(false);

    expect(AUDIT_MODULES).toEqual([
      "identity",
      "configuration",
      "master_data",
      "reception",
      "operations",
      "balance",
      "commercial",
      "integration",
    ]);

    for (const moduleName of AUDIT_MODULES) {
      expect(isAuditModule(moduleName)).toBe(true);
    }
    expect(isAuditModule("audit")).toBe(false);
    expect(isAuditModule(undefined)).toBe(false);
  });

  it("InMemoryAuditWriter preserva reason, authorizationRef, JsonValue y aísla mutaciones", async () => {
    const writer = new InMemoryAuditWriter();
    const mutableDate = new Date(T0.getTime());
    const mutablePrevious: { [key: string]: string } = { humidityPct: "8.5000" };
    const mutableNext: { [key: string]: string } = { humidityPct: "9.2500" };

    await writer.write({
      occurredAt: mutableDate,
      actorId: "actor-01",
      actorRole: "COMMERCIAL_OFFICER",
      category: "COMMERCIAL_AND_STRATEGIC_EXCEPTIONS",
      module: "commercial",
      action: "COMMERCIAL_LOT_QUARANTINED",
      targetId: "LOT-CON-20261221-001",
      previousValue: mutablePrevious,
      newValue: mutableNext,
      reason: "Humedad oficial supera límite contractual",
      authorizationRef: "ACTA-EXC20-001",
    });

    mutableDate.setUTCFullYear(2030);
    mutablePrevious.humidityPct = "0.0000";
    mutableNext.humidityPct = "99.0000";

    expect(writer.events).toHaveLength(1);
    const recorded = writer.events[0];
    expect(recorded.occurredAt.toISOString()).toBe(T0.toISOString());
    expect(recorded.previousValue).toEqual({ humidityPct: "8.5000" });
    expect(recorded.newValue).toEqual({ humidityPct: "9.2500" });
    expect(recorded.reason).toBe("Humedad oficial supera límite contractual");
    expect(recorded.authorizationRef).toBe("ACTA-EXC20-001");
    expect(Object.isFrozen(recorded)).toBe(true);
    expect(Object.isFrozen(recorded.newValue)).toBe(true);

    writer.clear();
    expect(writer.events).toHaveLength(0);
  });
});

describe("IdentityAuditWriterAdapter (compatibilidad M 0.1, V3)", () => {
  it("delega al puerto transversal fijando category SECURITY_AND_ACCESS y module identity", async () => {
    const targetWriter = new InMemoryAuditWriter();
    const adapter = new IdentityAuditWriterAdapter(targetWriter);

    await adapter.write({
      occurredAt: T0,
      actorId: "admin-1",
      actorRole: "SYSTEM_ADMIN",
      category: "SECURITY_AND_ACCESS",
      module: "identity",
      action: "USER_ROLE_CHANGED",
      targetId: "user-42",
      previousValue: { role: "PLANT_OPERATOR" },
      newValue: { role: "QUALITY_ANALYST" },
    });

    expect(targetWriter.events).toHaveLength(1);
    expect(targetWriter.events[0]).toEqual({
      occurredAt: T0,
      actorId: "admin-1",
      actorRole: "SYSTEM_ADMIN",
      category: "SECURITY_AND_ACCESS",
      module: "identity",
      action: "USER_ROLE_CHANGED",
      targetId: "user-42",
      previousValue: { role: "PLANT_OPERATOR" },
      newValue: { role: "QUALITY_ANALYST" },
      reason: null,
      authorizationRef: null,
    });
  });

  it("rechaza cargas no serializables como JSON en previousValue o newValue", async () => {
    const targetWriter = new InMemoryAuditWriter();
    const adapter = new IdentityAuditWriterAdapter(targetWriter);

    await expect(
      adapter.write({
        occurredAt: T0,
        actorId: "admin-1",
        actorRole: "SYSTEM_ADMIN",
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "USER_UPDATED",
        targetId: "user-42",
        previousValue: { invalid: BigInt(10) },
        newValue: null,
      }),
    ).rejects.toThrow(TypeError);

    await expect(
      adapter.write({
        occurredAt: T0,
        actorId: "admin-1",
        actorRole: "SYSTEM_ADMIN",
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "USER_UPDATED",
        targetId: "user-42",
        previousValue: null,
        newValue: { invalid: Number.NaN },
      }),
    ).rejects.toThrow(TypeError);

    expect(targetWriter.events).toHaveLength(0);
  });

  it("propaga errores del AuditWriter subyacente (fail-closed)", async () => {
    const failingWriter: AuditWriter = {
      write: async () => {
        throw new Error("Fallo de persistencia simulado");
      },
    };
    const adapter = new IdentityAuditWriterAdapter(failingWriter);

    await expect(
      adapter.write({
        occurredAt: T0,
        actorId: null,
        actorRole: null,
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "LOGIN_FAILED",
        targetId: null,
        previousValue: null,
        newValue: { reason: "INVALID_CREDENTIALS" },
      }),
    ).rejects.toThrow("Fallo de persistencia simulado");
  });
});
