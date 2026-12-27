/** Corrección: antes y después, sin cambios (D5B-2) y metales certificados (I-10). */
import { describe, expect, it } from "vitest";

import { toComparisonRows } from "@/app/(authenticated)/balance/holdup/_lib/comparison-view";

import { certifyInput, createWorld, d, vesselInput } from "./fakes";

async function certified() {
  const world = createWorld();
  const created = await world.certify.execute(certifyInput());
  const request = (overrides = {}) => ({
    sessionId: "session",
    certificateId: created.id,
    expectedRevision: 1,
    reason: "Lectura corregida",
    vessels: [vesselInput(overrides)],
  });
  return { ...world, created, request };
}

describe("corrección de un certificado", () => {
  it("la vista previa compara sin guardar y coincide con lo que se guarda", async () => {
    const { correction, update, repository, state, created, request } = await certified();
    const preview = await correction.execute(request({ bedHeightM: d("1.5") }));

    expect(preview.hasChanges).toBe(true);
    expect([preview.before.totalDryMassTms, preview.after.totalDryMassTms]).toEqual(["50.0000", "41.1987"]);
    expect(repository.records[0]).toEqual(created);
    expect(state.audit).toHaveLength(1);
    expect(toComparisonRows(preview).find((row) => row.label.endsWith("Masa seca (TMS)"))).toMatchObject({
      before: "50,0000",
      after: "41,1987",
      change: "Cambiado (-8,8013)",
    });

    const updated = await update.execute(request({ bedHeightM: d("1.5") }));
    expect(updated.vessels).toEqual(preview.after.vessels);
  });

  it("D5B-2: el mismo valor escrito distinto no es un cambio y no se guarda", async () => {
    const { correction, update, state, request } = await certified();

    expect((await correction.execute(request({ bedHeightM: d("1.6000") }))).hasChanges).toBe(false);
    await expect(update.execute(request())).rejects.toMatchObject({ code: "BUSINESS_RULE_VIOLATION" });
    expect(state.audit).toHaveLength(1);
  });

  it("I-10: un metal certificado no puede quedar vacío", async () => {
    const { correction, request } = await certified();
    const grades = [{ elementSymbol: "Zn", grade: d("1"), source: "ESTIMADA" as const }];

    await expect(correction.execute(request({ grades: [] }))).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
      fieldErrors: { "ESP-CONC-01.grades.Cu": "Un metal ya certificado no puede quedar vacío" },
    });
    await expect(correction.execute(request({ grades }))).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });
  });

  it("exige permiso y respeta el balance certificado", async () => {
    const { correction, state, request } = await certified();
    state.allowed = false;
    await expect(correction.execute(request())).rejects.toMatchObject({ code: "FORBIDDEN" });
    state.allowed = true;
    state.sealedDays.add("2026-12-20");
    await expect(correction.execute(request())).rejects.toMatchObject({ code: "BUSINESS_RULE_VIOLATION" });
  });
});
