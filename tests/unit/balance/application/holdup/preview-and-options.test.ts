/** Vista previa y opciones del formulario. CU-025 paso 4; D5-3; CA-12. */
import { describe, expect, it } from "vitest";

import { certifyInput, createWorld, d, vesselInput } from "./fakes";

describe("PreviewHoldup", () => {
  it("calcula masa, metal y ΔI sin guardar ni auditar, igual que certificar", async () => {
    const { preview, certify, repository, state } = createWorld();
    await certify.execute(certifyInput({ vessels: [vesselInput({ bedHeightM: d("1.5") })] }));
    const next = certifyInput({ productionDate: "2026-12-21" });

    const result = await preview.execute(next);
    expect(repository.records).toHaveLength(1);
    expect(state.audit).toHaveLength(1);
    expect(result.totalDryMassTms).toBe("50.0000");
    expect(result.metalsByVessel[0].metals).toEqual([{ elementSymbol: "Cu", amount: "12.5", unit: "t" }]);
    expect(result.variation.available).toBe(true);

    const certificate = await certify.execute(next);
    expect(certificate.vessels).toEqual(result.vessels);
  });

  it("aplica las mismas restricciones y permisos que certificar", async () => {
    const { preview, state } = createWorld();
    state.allowed = false;
    await expect(preview.execute(certifyInput())).rejects.toMatchObject({ code: "FORBIDDEN" });
    state.allowed = true;
    state.sealedDays.add("2026-12-20");
    await expect(preview.execute(certifyInput())).rejects.toMatchObject({ code: "BUSINESS_RULE_VIOLATION" });
  });
});

describe("GetHoldupFormOptions", () => {
  it("D5-3: marca los de mantenimiento como no disponibles y omite los inactivos", async () => {
    const { options } = createWorld();
    const result = await options.execute({ sessionId: "session" });

    expect(result.circuits.map((c) => [c.code, c.isAvailable])).toEqual([
      ["CIR-FLOT-01", true],
      ["CIR-FLOT-02", false],
    ]);
  });

  it.each([
    ["2026-12-27T12:00:00.000Z", "2026-12-26"],
    ["2026-12-27T09:59:00.000Z", "2026-12-25"],
  ])("a las %s el último día terminado es %s", async (now, expected) => {
    const { options, state } = createWorld();
    state.now = new Date(now);

    expect((await options.execute({ sessionId: "session" })).lastFinishedDate).toBe(expected);
  });
});
