/**
 * Prueba de humo de composición acíclica y guardia de producción D-07 (WP-0.6).
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveAdapterMode } from "@/infrastructure/composition/adapter-mode";
import { getBalanceStatusQueryService } from "@/infrastructure/composition/balance";
import { getCommercialQueryService } from "@/infrastructure/composition/commercial";
import { getOperationalConfigReader } from "@/infrastructure/composition/configuration";
import { getCriticalEventPublisher } from "@/infrastructure/composition/integration";
import { getMasterDataQueryService } from "@/infrastructure/composition/master-data";
import {
  getConcentrateLotCommandService,
  getOperationsQueryService,
} from "@/infrastructure/composition/operations";
import { getReceptionQueryService } from "@/infrastructure/composition/reception";

describe("Composition roots WP-0.6 — sin ciclos y guardia D-07", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("resuelve todos los getters hoja sin ciclos en desarrollo/pruebas", () => {
    expect(getMasterDataQueryService()).toBeDefined();
    expect(getOperationalConfigReader()).toBeDefined();
    expect(getReceptionQueryService()).toBeDefined();
    expect(getOperationsQueryService()).toBeDefined();
    expect(getConcentrateLotCommandService()).toBeDefined();
    expect(getBalanceStatusQueryService()).toBeDefined();
    expect(getCommercialQueryService()).toBeDefined();
    expect(getCriticalEventPublisher()).toBeDefined();
  });

  it("lanza error fatal al resolver cualquier adaptador seeded cuando NODE_ENV=production (D-07)", () => {
    vi.stubEnv("NODE_ENV", "production");

    expect(() => getReceptionQueryService()).toThrow(/seeded.*production/i);
    expect(() => getOperationsQueryService()).toThrow(/seeded.*production/i);
    expect(() => getConcentrateLotCommandService()).toThrow(/seeded.*production/i);
    expect(() => getBalanceStatusQueryService()).toThrow(/seeded.*production/i);
    expect(() => getCommercialQueryService()).toThrow(/seeded.*production/i);
    expect(() => getCriticalEventPublisher()).toThrow(/seeded.*production/i);

    // Los adaptadores reales Prisma sí resuelven en producción.
    expect(getMasterDataQueryService()).toBeDefined();
    expect(getOperationalConfigReader()).toBeDefined();
  });

  it("rechaza valores inválidos de MES_ADAPTER_* y modos aún no implementados", () => {
    expect(() =>
      resolveAdapterMode({
        moduleName: "reception",
        defaultMode: "seeded",
        supportsPrisma: false,
        supportsSeeded: true,
        env: { NODE_ENV: "test", MES_ADAPTER_RECEPTION: "invalido" },
      }),
    ).toThrow(/Valor inválido/);

    expect(() =>
      resolveAdapterMode({
        moduleName: "reception",
        defaultMode: "seeded",
        supportsPrisma: false,
        supportsSeeded: true,
        env: { NODE_ENV: "test", MES_ADAPTER_RECEPTION: "prisma" },
      }),
    ).toThrow(/aún no dispone de un adaptador "prisma"/);

    expect(() =>
      resolveAdapterMode({
        moduleName: "master-data",
        defaultMode: "prisma",
        supportsPrisma: true,
        supportsSeeded: false,
        env: { NODE_ENV: "test", MES_ADAPTER_MASTER_DATA: "seeded" },
      }),
    ).toThrow(/no soporta el adaptador "seeded"/);
  });
});
