/**
 * Adaptador seeded en memoria (solo dev/test — D-05, D-07) de `ConcentrateLotCommandService`.
 *
 * - Comparte `SeededOperationsStore` con `SeededOperationsQueryService`.
 * - NO re-autoriza (la autorización pertenece al caso de uso llamador en `commercial`).
 * - Audita cada mutación bajo `module: "operations"` y `category: "OPERATIONAL_AND_METALLURGICAL"`.
 */
import type { AuditWriter } from "@/modules/audit/ports/inbound/audit-writer";
import type { SeededOperationsStore } from "@/modules/operations/adapters/outbound/seeded-operations-store";
import {
  ConcentrateLotCommandError,
  type ApplyCommercialCertificationInput,
  type ApplyCommercialCertificationResult,
  type ConcentrateLotCommandService,
  type RegisterDispatchExitInput,
} from "@/modules/operations/ports/inbound/concentrate-lot-command-service";
import { dec, isDecimalString, toDecimalString, type DecimalString } from "@/shared/decimal/decimal";

const HUNDRED = dec("100");
const ONE = dec("1");

function assertValidHumidityPct(raw: unknown): DecimalString {
  if (!isDecimalString(raw)) {
    throw new ConcentrateLotCommandError(
      "VALIDATION_ERROR",
      "La humedad oficial debe ser un DecimalString válido.",
      { officialHumidityPct: "Formato decimal inválido." },
    );
  }

  const parsed = dec(raw);
  if (parsed.lessThan(0) || parsed.greaterThanOrEqualTo(HUNDRED)) {
    throw new ConcentrateLotCommandError(
      "VALIDATION_ERROR",
      "La humedad oficial debe estar en el rango [0%, 100%).",
      { officialHumidityPct: "Debe cumplir 0 <= humedad < 100." },
    );
  }

  return toDecimalString(parsed, 4);
}

export class SeededConcentrateLotCommandService implements ConcentrateLotCommandService {
  constructor(
    private readonly store: SeededOperationsStore,
    private readonly auditWriter: AuditWriter,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  async applyCommercialCertification(
    input: ApplyCommercialCertificationInput,
  ): Promise<ApplyCommercialCertificationResult> {
    if (
      input.outcome !== "LIBERADO_PARA_VENTA" &&
      input.outcome !== "EN_CUARENTENA_COMERCIAL"
    ) {
      throw new ConcentrateLotCommandError(
        "VALIDATION_ERROR",
        "Resultado de certificación comercial inválido.",
        { outcome: "Debe ser LIBERADO_PARA_VENTA o EN_CUARENTENA_COMERCIAL." },
      );
    }

    const certificateCode = input.certificateCode.trim();
    if (certificateCode.length === 0) {
      throw new ConcentrateLotCommandError(
        "VALIDATION_ERROR",
        "El código de certificado comercial es obligatorio.",
        { certificateCode: "Campo obligatorio." },
      );
    }

    const officialHumidityPct = assertValidHumidityPct(input.officialHumidityPct);

    const lot = this.store.getLotById(input.lotId);
    if (!lot) {
      throw new ConcentrateLotCommandError(
        "NOT_FOUND",
        `Lote de concentrado no encontrado: ${input.lotId}`,
      );
    }

    const alreadyDispatched =
      lot.commercialStatus === "DESPACHADO" || dec(lot.availableTms).lessThan(dec(lot.officialTms));
    if (alreadyDispatched) {
      throw new ConcentrateLotCommandError(
        "CONFLICT",
        `El lote ${lot.lotCode} ya registra despachos y no admite recertificación.`,
      );
    }

    let nextOfficialTms: DecimalString = lot.officialTms;
    let nextAvailableTms: DecimalString = lot.availableTms;
    let deltaTmsForLedger: DecimalString | null = null;

    if (input.recalculateTms) {
      const recalculated = dec(lot.tmh).times(ONE.minus(dec(officialHumidityPct).dividedBy(HUNDRED)));
      nextOfficialTms = toDecimalString(recalculated, 4);
      const delta = dec(nextOfficialTms).minus(dec(lot.officialTms));
      deltaTmsForLedger = toDecimalString(delta, 4);
      nextAvailableTms = toDecimalString(dec(lot.availableTms).plus(delta), 4);

      if (dec(nextAvailableTms).isNegative()) {
        throw new ConcentrateLotCommandError(
          "BUSINESS_RULE_VIOLATION",
          `El recálculo de TMS produce saldo negativo para el lote ${lot.lotCode}.`,
        );
      }

      const warehouseBalance = this.store.getWarehouseBalance(lot.warehouseId);
      if (!warehouseBalance) {
        throw new ConcentrateLotCommandError(
          "NOT_FOUND",
          `Almacén no encontrado para el lote ${lot.lotCode}: ${lot.warehouseId}`,
        );
      }

      const projectedBalance = dec(warehouseBalance.balanceTms).plus(delta);
      if (projectedBalance.isNegative()) {
        throw new ConcentrateLotCommandError(
          "BUSINESS_RULE_VIOLATION",
          `El ajuste del lote ${lot.lotCode} dejaría saldo negativo en el almacén ${warehouseBalance.warehouseCode}.`,
        );
      }

      if (projectedBalance.greaterThan(dec(warehouseBalance.maxCapacityTms))) {
        throw new ConcentrateLotCommandError(
          "BUSINESS_RULE_VIOLATION",
          `El ajuste del lote ${lot.lotCode} excede la capacidad máxima del almacén ${warehouseBalance.warehouseCode}.`,
        );
      }
    }

    const occurredAt = this.clock();
    const { previous, next } = this.store.applyCertificationUpdate({
      lotId: lot.lotId,
      outcome: input.outcome,
      officialHumidityPct,
      certificateCode,
      officialTms: nextOfficialTms,
      availableTms: nextAvailableTms,
      deltaTmsForLedger,
      occurredAt,
    });

    await this.auditWriter.write({
      occurredAt,
      actorId: input.actor.actorId,
      actorRole: input.actor.actorRole,
      category: "OPERATIONAL_AND_METALLURGICAL",
      module: "operations",
      action: "CONCENTRATE_LOT_COMMERCIAL_CERTIFICATION_APPLIED",
      targetId: next.lotId,
      previousValue: {
        commercialStatus: previous.commercialStatus,
        officialHumidityPct: previous.officialHumidityPct,
        officialTms: previous.officialTms,
        availableTms: previous.availableTms,
        certificateCode: previous.certificateCode,
      },
      newValue: {
        commercialStatus: next.commercialStatus,
        officialHumidityPct: next.officialHumidityPct,
        officialTms: next.officialTms,
        availableTms: next.availableTms,
        certificateCode: next.certificateCode,
        recalculateTms: input.recalculateTms,
        adjustmentDeltaTms: deltaTmsForLedger,
      },
      authorizationRef: input.authorizationRef ?? null,
    });

    return Object.freeze({ officialTms: next.officialTms });
  }

  async registerDispatchExit(input: RegisterDispatchExitInput): Promise<void> {
    const dispatchCode = input.dispatchCode.trim();
    if (dispatchCode.length === 0) {
      throw new ConcentrateLotCommandError(
        "VALIDATION_ERROR",
        "El código de despacho es obligatorio.",
        { dispatchCode: "Campo obligatorio." },
      );
    }

    if (input.allocations.length === 0) {
      throw new ConcentrateLotCommandError(
        "VALIDATION_ERROR",
        "Debe especificar al menos una asignación de lote para registrar la salida de despacho.",
        { allocations: "Lista vacía." },
      );
    }

    const totalByLotId = new Map<string, ReturnType<typeof dec>>();
    for (const allocation of input.allocations) {
      if (!isDecimalString(allocation.tmsDispatched)) {
        throw new ConcentrateLotCommandError(
          "VALIDATION_ERROR",
          `La masa despachada para el lote ${allocation.lotId} debe ser un DecimalString válido.`,
          { tmsDispatched: "Formato decimal inválido." },
        );
      }

      const qty = dec(allocation.tmsDispatched);
      if (qty.lessThanOrEqualTo(0)) {
        throw new ConcentrateLotCommandError(
          "VALIDATION_ERROR",
          `La masa despachada para el lote ${allocation.lotId} debe ser mayor que cero.`,
          { tmsDispatched: "Debe ser estrictamente > 0." },
        );
      }

      const current = totalByLotId.get(allocation.lotId) ?? dec("0");
      totalByLotId.set(allocation.lotId, current.plus(qty));
    }

    // Validación atómica de todos los lotes y saldos de almacén antes de mutar.
    const warehouseDelta = new Map<string, ReturnType<typeof dec>>();
    const lotTotals: Array<{ readonly lotId: string; readonly totalTms: DecimalString }> = [];

    for (const [lotId, requestedTotal] of totalByLotId.entries()) {
      const lot = this.store.getLotById(lotId);
      if (!lot) {
        throw new ConcentrateLotCommandError(
          "NOT_FOUND",
          `Lote de concentrado no encontrado: ${lotId}`,
        );
      }

      if (lot.commercialStatus !== "LIBERADO_PARA_VENTA") {
        throw new ConcentrateLotCommandError(
          "BUSINESS_RULE_VIOLATION",
          `El lote ${lot.lotCode} no puede despacharse en estado ${lot.commercialStatus}; debe estar LIBERADO_PARA_VENTA.`,
        );
      }

      if (requestedTotal.greaterThan(dec(lot.availableTms))) {
        throw new ConcentrateLotCommandError(
          "BUSINESS_RULE_VIOLATION",
          `Saldo insuficiente en el lote ${lot.lotCode}: disponible ${lot.availableTms} TMS, solicitado ${toDecimalString(requestedTotal, 4)} TMS.`,
        );
      }

      const prevWhDelta = warehouseDelta.get(lot.warehouseId) ?? dec("0");
      warehouseDelta.set(lot.warehouseId, prevWhDelta.plus(requestedTotal));

      lotTotals.push({
        lotId,
        totalTms: toDecimalString(requestedTotal, 4),
      });
    }

    for (const [warehouseId, totalExit] of warehouseDelta.entries()) {
      const balance = this.store.getWarehouseBalance(warehouseId);
      if (!balance) {
        throw new ConcentrateLotCommandError(
          "NOT_FOUND",
          `Almacén no encontrado: ${warehouseId}`,
        );
      }

      if (totalExit.greaterThan(dec(balance.balanceTms))) {
        throw new ConcentrateLotCommandError(
          "BUSINESS_RULE_VIOLATION",
          `Saldo insuficiente en almacén ${balance.warehouseCode}: disponible ${balance.balanceTms} TMS, salida ${toDecimalString(totalExit, 4)} TMS.`,
        );
      }
    }

    const occurredAt = this.clock();
    const transitions = this.store.applyDispatchExit({
      dispatchCode,
      lotTotals,
      occurredAt,
    });

    for (const { previous, next } of transitions) {
      const matching = lotTotals.find((entry) => entry.lotId === next.lotId)!;
      await this.auditWriter.write({
        occurredAt,
        actorId: input.actor.actorId,
        actorRole: input.actor.actorRole,
        category: "OPERATIONAL_AND_METALLURGICAL",
        module: "operations",
        action: "CONCENTRATE_DISPATCH_EXIT_REGISTERED",
        targetId: next.lotId,
        previousValue: {
          commercialStatus: previous.commercialStatus,
          availableTms: previous.availableTms,
        },
        newValue: {
          dispatchCode,
          tmsDispatched: matching.totalTms,
          commercialStatus: next.commercialStatus,
          availableTms: next.availableTms,
        },
        authorizationRef: input.authorizationRef ?? null,
      });
    }
  }
}
