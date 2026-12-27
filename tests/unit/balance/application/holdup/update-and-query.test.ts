/** Precarga, edición y consulta. Criterios: CA-03, CA-06, CA-08, CA-10, CA-11, CA-12; D4-1, D4-3. */
import { describe, expect, it } from "vitest";

import { DAY, certifyInput, createWorld, d, vesselInput } from "./fakes";

const prepareInput = { sessionId: "session", circuitId: "circuit-1", productionDate: DAY };

function edit(certificateId: string, overrides: Record<string, unknown> = {}) {
  return {
    sessionId: "session",
    certificateId,
    expectedRevision: 1,
    reason: "Lectura corregida",
    vessels: [vesselInput({ bedHeightM: d("1.5") })],
    ...overrides,
  };
}

describe("precarga", () => {
  it("CA-03: precarga lecturas y ley pidiendo a operación por identificador (B-06)", async () => {
    const { prepare, state, repository } = createWorld();
    const prepared = await prepare.execute(prepareInput);

    expect(state.requestedCircuits).toEqual(["circuit-1"]);
    expect(prepared.vessels[0].reading?.bedHeightM).toBe("1.6000");
    expect(prepared.vessels[0].suggestedGrades).toEqual([
      { elementSymbol: "Cu", grade: "25.000000", source: "ESTIMADA" },
    ]);
    expect(prepared.elements.map((element) => element.elementSymbol)).toEqual(["Cu"]);
    expect(repository.records).toEqual([]);
  });

  it("D4-3: sin lectura permite captura manual y sugiere el promedio de los lotes", async () => {
    const { prepare, state } = createWorld();
    state.hasSummary = false;
    const [vessel] = (await prepare.execute(prepareInput)).vessels;

    expect(vessel.reading).toBeNull();
    expect(vessel.suggestedGrades).toEqual([{ elementSymbol: "Cu", grade: "24.000000", source: "ESTIMADA" }]);
  });
});

describe("edición", () => {
  it("CA-06 y CA-10: usa la geometría congelada, admite el ensayo y audita ambos valores", async () => {
    const { certify, update, state } = createWorld();
    const created = await certify.execute(certifyInput());
    Object.assign(state.topology.vessels[0], { diameterM: d("20") });

    const grades = [
      { elementSymbol: "Cu", grade: d("26"), source: "ENSAYO_UNDERFLOW" as const, assayReference: "LAB-7" },
    ];
    const updated = await update.execute(edit(created.id, { vessels: [vesselInput({ grades })] }));

    expect(updated.vessels[0].geometry.diameterM).toBe("12");
    expect(updated.vessels[0].dryMassTms).toBe("50.0000");
    expect(updated.vessels[0].grades[0]).toMatchObject({ source: "ENSAYO_UNDERFLOW", assayReference: "LAB-7" });
    expect(state.audit[1]).toMatchObject({ action: "HOLDUP_UPDATED", reason: "Lectura corregida" });
    expect(state.audit[1].previousValue).not.toEqual(state.audit[1].newValue);
  });

  it.each([
    ["motivo vacío (I-02)", { reason: "  " }, "VALIDATION_ERROR"],
    ["revisión antigua", { expectedRevision: 0 }, "CONFLICT"],
  ])("rechaza %s", async (_case, overrides, code) => {
    const { certify, update } = createWorld();
    const created = await certify.execute(certifyInput());

    await expect(update.execute(edit(created.id, overrides))).rejects.toMatchObject({ code });
  });

  it("CA-11 y CA-12: bloquea con balance certificado o sin permiso, sin cambiar nada", async () => {
    const { certify, update, state, repository } = createWorld();
    const created = await certify.execute(certifyInput());

    state.sealedDays.add(DAY);
    await expect(update.execute(edit(created.id))).rejects.toMatchObject({ code: "BUSINESS_RULE_VIOLATION" });
    state.sealedDays.clear();
    state.allowed = false;
    await expect(update.execute(edit(created.id))).rejects.toMatchObject({ code: "FORBIDDEN" });

    expect(repository.records[0]).toEqual(created);
  });
});

describe("consulta", () => {
  it("CA-08: sin apertura ΔI no está disponible; con ella se calcula", async () => {
    const { certify, get } = createWorld();
    const first = await certify.execute(certifyInput({ vessels: [vesselInput({ bedHeightM: d("1.5") })] }));
    const second = await certify.execute(certifyInput({ productionDate: "2026-12-21" }));

    const opening = await get.execute({ sessionId: "session", certificateId: first.id });
    expect(opening.variation).toMatchObject({ available: false, reason: "NO_OPENING" });

    const detail = await get.execute({ sessionId: "session", certificateId: second.id });
    expect(detail.metalsByVessel[0].metals).toEqual([{ elementSymbol: "Cu", amount: "12.5", unit: "t" }]);
    expect(detail.variation).toMatchObject({ available: true });
  });
});
