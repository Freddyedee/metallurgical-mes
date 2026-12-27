/** CertifyHoldup. Criterios: CA-02, CA-09, CA-12, CA-13; I-01; D4-2, D4-4, D4-5. */
import { describe, expect, it } from "vitest";

import { certifyInput, createWorld, d, vesselInput } from "./fakes";

describe("certificación", () => {
  it("CA-09: calcula en el servidor, numera y audita", async () => {
    const { certify, state } = createWorld();
    const certificate = await certify.execute(certifyInput());

    expect(certificate.code).toBe("CUB-ESP-20261220-01");
    expect(certificate.status).toBe("INVENTARIO_TRANSITO_CUBICADO");
    expect(certificate.cutAt.toISOString()).toBe("2026-12-21T10:00:00.000Z");
    expect(certificate.vessels[0].dryMassTms).toBe("50.0000");
    expect(state.audit.map((event) => [event.action, event.actorId, event.targetId])).toEqual([
      ["HOLDUP_CERTIFIED", "user-1", certificate.id],
    ]);
  });

  it("reintenta si la secuencia fue tomada y se rinde a la tercera", async () => {
    const world = createWorld();
    world.repository.takenSequences = 2;
    await expect(world.certify.execute(certifyInput())).resolves.toBeDefined();

    const other = createWorld();
    other.repository.takenSequences = 3;
    await expect(other.certify.execute(certifyInput())).rejects.toMatchObject({ reason: "SEQUENCE_TAKEN" });
  });

  it("CA-02: no crea un segundo certificado del mismo corte", async () => {
    const { certify, repository } = createWorld();
    await certify.execute(certifyInput());

    await expect(certify.execute(certifyInput())).rejects.toMatchObject({ code: "CONFLICT" });
    expect(repository.records).toHaveLength(1);
  });

  it("CA-12: sin permiso no hay cambios ni auditoría", async () => {
    const { certify, repository, state } = createWorld();
    state.allowed = false;

    await expect(certify.execute(certifyInput())).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(repository.records).toEqual([]);
    expect(state.audit).toEqual([]);
  });

  it.each([
    ["I-01: el día no ha terminado", { now: new Date("2026-12-21T09:59:00.000Z") }],
    ["D4-2: balance del día sellado", { sealedDays: new Set(["2026-12-20"]) }],
    ["D4-2: balance del día siguiente sellado", { sealedDays: new Set(["2026-12-21"]) }],
  ])("%s", async (_case, changes) => {
    const { certify, repository, state } = createWorld();
    Object.assign(state, changes);

    await expect(certify.execute(certifyInput())).rejects.toMatchObject({ code: "BUSINESS_RULE_VIOLATION" });
    expect(repository.records).toEqual([]);
  });

  it("avisa si el circuito no existe", async () => {
    const { certify, state } = createWorld();
    await expect(certify.execute(certifyInput({ circuitId: "otro" }))).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });

  it.each(["INACTIVO", "EN_MANTENIMIENTO"])("I-13: no cubica un circuito %s", async (status) => {
    const { certify, repository, state } = createWorld();
    Object.assign(state.topology.circuit, { status });

    await expect(certify.execute(certifyInput())).rejects.toMatchObject({
      code: "BUSINESS_RULE_VIOLATION",
    });
    expect(repository.records).toEqual([]);
  });

  it.each(["Hg", "Fe"])("D4-4: rechaza una ley de %s", async (elementSymbol) => {
    const { certify } = createWorld();
    const grades = [{ elementSymbol, grade: d("1"), source: "ESTIMADA" as const }];

    await expect(
      certify.execute(certifyInput({ vessels: [vesselInput({ grades })] })),
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR", fieldErrors: { [`grades.${elementSymbol}`]: expect.any(String) } });
  });

  it("CA-04: identifica el equipo y el campo inválido", async () => {
    const { certify } = createWorld();
    const vessels = [vesselInput({ bedHeightM: d("2.51") })];

    await expect(certify.execute(certifyInput({ vessels }))).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
      fieldErrors: { "ESP-CONC-01.bedHeightM": expect.any(String) },
    });
  });
});
