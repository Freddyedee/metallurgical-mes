/**
 * Suite contractual reutilizable para `ConcentrateLotCommandService` (S4 -> S2 / D-05).
 */
import { describe, expect, it } from "vitest";
import type { AuditEvent } from "@/modules/audit/ports/inbound/audit-writer";
import type { VerifiedActor } from "@/modules/identity/ports/inbound/authorization-service";
import type { ConcentrateLotCommandService } from "@/modules/operations/ports/inbound/concentrate-lot-command-service";
import type { OperationsQueryService } from "@/modules/operations/ports/inbound/operations-query-service";
import { toDecimalString } from "@/shared/decimal/decimal";
import { MES_DEMO_SCENARIO } from "@/shared/demo-scenario/mes-demo-scenario";
import { isMappedApplicationError } from "@/shared/errors/mapped-application-error";

export interface ConcentrateLotCommandServiceContractHarness {
  readonly commandService: ConcentrateLotCommandService;
  readonly queryService: OperationsQueryService;
  readonly getAuditEvents: () => readonly AuditEvent[];
}

const QUALITY_ACTOR: VerifiedActor = Object.freeze({
  actorId: "actor-quality-01",
  actorRole: "QUALITY_ANALYST",
});

const COMMERCIAL_ACTOR: VerifiedActor = Object.freeze({
  actorId: "actor-commercial-01",
  actorRole: "COMMERCIAL_OFFICER",
});

export function runConcentrateLotCommandServiceContractSuite(
  adapterName: string,
  createHarness: () =>
    | Promise<ConcentrateLotCommandServiceContractHarness>
    | ConcentrateLotCommandServiceContractHarness,
): void {
  describe(`Contrato ConcentrateLotCommandService (${adapterName})`, () => {
    it("aplica certificación comercial con recálculo de TMS (recalculateTms=true), actualiza saldo de almacén y audita en operations", async () => {
      const harness = await createHarness();
      const lotId = MES_DEMO_SCENARIO.concentrateLots[0].lotId; // TMH 25.0000, H2O prov 8.0000% -> 23.0000 TMS

      const result = await harness.commandService.applyCommercialCertification({
        lotId,
        outcome: "LIBERADO_PARA_VENTA",
        officialHumidityPct: toDecimalString("10.0000", 4),
        certificateCode: "CERT-PROD-20261220-001",
        recalculateTms: true,
        actor: QUALITY_ACTOR,
        authorizationRef: "AUTH-RF032-001",
      });

      // 25.0000 * (1 - 10/100) = 22.5000 (delta = -0.5000 -> almacén = 50.1000)
      expect(result.officialTms).toBe("22.5000");

      const pending = await harness.queryService.getPendingCertificationLots();
      expect(pending.some((l) => l.lotId === lotId)).toBe(false);
      expect(pending).toHaveLength(1);

      const balance = await harness.queryService.getWarehouseBalance(
        MES_DEMO_SCENARIO.warehouse.code,
      );
      expect(balance?.balanceTms).toBe("50.1000");

      const events = harness.getAuditEvents();
      expect(events).toHaveLength(1);
      expect(events[0]?.module).toBe("operations");
      expect(events[0]?.category).toBe("OPERATIONAL_AND_METALLURGICAL");
      expect(events[0]?.actorId).toBe(QUALITY_ACTOR.actorId);
      expect(events[0]?.authorizationRef).toBe("AUTH-RF032-001");
    });

    it("aplica certificación sin recálculo de TMS (recalculateTms=false) y preserva el saldo de almacén", async () => {
      const harness = await createHarness();
      const lotId = MES_DEMO_SCENARIO.concentrateLots[1].lotId; // 27.6000 TMS

      const result = await harness.commandService.applyCommercialCertification({
        lotId,
        outcome: "EN_CUARENTENA_COMERCIAL",
        officialHumidityPct: toDecimalString("11.0000", 4),
        certificateCode: "CERT-PROD-20261220-002",
        recalculateTms: false,
        actor: QUALITY_ACTOR,
      });

      expect(result.officialTms).toBe("27.6000");

      const balance = await harness.queryService.getWarehouseBalance(
        MES_DEMO_SCENARIO.warehouse.code,
      );
      expect(balance?.balanceTms).toBe("50.6000");

      // Intentar despachar un lote en cuarentena falla con BUSINESS_RULE_VIOLATION.
      await expect(
        harness.commandService.registerDispatchExit({
          dispatchCode: "DESP-20261220-001",
          allocations: [{ lotId, tmsDispatched: toDecimalString("5.0000", 4) }],
          actor: COMMERCIAL_ACTOR,
        }),
      ).rejects.toSatisfy(
        (error: unknown) =>
          isMappedApplicationError(error) && error.code === "BUSINESS_RULE_VIOLATION",
      );
    });

    it("registra salida de despacho descontando saldo, rechaza saldos negativos y rechaza recertificar un lote despachado", async () => {
      const harness = await createHarness();
      const lotId = MES_DEMO_SCENARIO.concentrateLots[0].lotId; // 23.0000 TMS

      await harness.commandService.applyCommercialCertification({
        lotId,
        outcome: "LIBERADO_PARA_VENTA",
        officialHumidityPct: toDecimalString("8.0000", 4),
        certificateCode: "CERT-PROD-20261220-001",
        recalculateTms: true,
        actor: QUALITY_ACTOR,
      });

      // Rechaza exceso sobre saldo disponible (no deja saldos negativos).
      await expect(
        harness.commandService.registerDispatchExit({
          dispatchCode: "DESP-OVER",
          allocations: [{ lotId, tmsDispatched: toDecimalString("23.0001", 4) }],
          actor: COMMERCIAL_ACTOR,
        }),
      ).rejects.toSatisfy(
        (error: unknown) =>
          isMappedApplicationError(error) && error.code === "BUSINESS_RULE_VIOLATION",
      );

      // Despacho parcial válido de 10.0000 TMS.
      await harness.commandService.registerDispatchExit({
        dispatchCode: "DESP-20261220-001",
        allocations: [{ lotId, tmsDispatched: toDecimalString("10.0000", 4) }],
        actor: COMMERCIAL_ACTOR,
        authorizationRef: "AUTH-RF035-001",
      });

      const balanceAfterPartial = await harness.queryService.getWarehouseBalance(
        MES_DEMO_SCENARIO.warehouse.code,
      );
      expect(balanceAfterPartial?.balanceTms).toBe("40.6000");

      // Recertificar un lote con masa despachada falla con CONFLICT.
      await expect(
        harness.commandService.applyCommercialCertification({
          lotId,
          outcome: "EN_CUARENTENA_COMERCIAL",
          officialHumidityPct: toDecimalString("9.5000", 4),
          certificateCode: "CERT-RECERT",
          recalculateTms: true,
          actor: QUALITY_ACTOR,
        }),
      ).rejects.toSatisfy(
        (error: unknown) => isMappedApplicationError(error) && error.code === "CONFLICT",
      );

      // Audita certificación + despacho bajo module = "operations".
      const events = harness.getAuditEvents();
      expect(events).toHaveLength(2);
      expect(events[1]?.module).toBe("operations");
      expect(events[1]?.category).toBe("OPERATIONAL_AND_METALLURGICAL");
      expect(events[1]?.authorizationRef).toBe("AUTH-RF035-001");
    });

    it("retorna NOT_FOUND para lotes inexistentes", async () => {
      const harness = await createHarness();

      await expect(
        harness.commandService.applyCommercialCertification({
          lotId: "LOT-NO-EXISTE",
          outcome: "LIBERADO_PARA_VENTA",
          officialHumidityPct: toDecimalString("8.0000", 4),
          certificateCode: "CERT-001",
          recalculateTms: false,
          actor: QUALITY_ACTOR,
        }),
      ).rejects.toSatisfy(
        (error: unknown) => isMappedApplicationError(error) && error.code === "NOT_FOUND",
      );
    });
  });
}
