/**
 * Estado en memoria del módulo `operations` para adaptadores seeded (solo dev/test — D-05, D-07).
 *
 * Modela los lotes de concentrado del Anexo A y el libro de movimientos append-only
 * (`ENTRADA` | `AJUSTE` | `SALIDA`) para que las operaciones de
 * `SeededConcentrateLotCommandService` se reflejen de inmediato en
 * `SeededOperationsQueryService`.
 */
import type {
  ConcentrateLotCommercialStatus,
  ConcentrateProductionLotDto,
  WarehouseBalanceDto,
} from "@/modules/operations/ports/inbound/operations-query-service";
import { dec, sum, toDecimalString, type DecimalString } from "@/shared/decimal/decimal";
import { MES_DEMO_SCENARIO } from "@/shared/demo-scenario/mes-demo-scenario";

export type SeededWarehouseMovementType = "ENTRADA" | "AJUSTE" | "SALIDA";

export interface SeededWarehouseMovement {
  readonly movementId: string;
  readonly warehouseId: string;
  readonly lotId: string;
  readonly type: SeededWarehouseMovementType;
  readonly deltaTms: DecimalString;
  readonly referenceCode: string;
  readonly occurredAt: Date;
}

interface MutableConcentrateLot {
  readonly lotId: string;
  readonly lotCode: string;
  readonly circuitId: string;
  readonly circuitCode: string;
  readonly warehouseId: string;
  readonly warehouseCode: string;
  readonly recordedAtMs: number;
  readonly tmh: DecimalString;
  readonly provisionalHumidityPct: DecimalString;
  officialHumidityPct: DecimalString | null;
  readonly provisionalTms: DecimalString;
  officialTms: DecimalString;
  availableTms: DecimalString;
  readonly primaryElementSymbol: string;
  readonly gradePct: DecimalString;
  commercialStatus: ConcentrateLotCommercialStatus;
  certificateCode: string | null;
}

export class SeededOperationsStore {
  private readonly lots = new Map<string, MutableConcentrateLot>();
  private readonly movements: SeededWarehouseMovement[] = [];
  private movementSequence = 0;

  constructor() {
    this.reset();
  }

  reset(): void {
    this.lots.clear();
    this.movements.length = 0;
    this.movementSequence = 0;

    for (const lot of MES_DEMO_SCENARIO.concentrateLots) {
      const record: MutableConcentrateLot = {
        lotId: lot.lotId,
        lotCode: lot.lotCode,
        circuitId: MES_DEMO_SCENARIO.circuit.id,
        circuitCode: MES_DEMO_SCENARIO.circuit.code,
        warehouseId: lot.warehouseId,
        warehouseCode: lot.warehouseCode,
        recordedAtMs: new Date(lot.recordedAtIso).getTime(),
        tmh: lot.tmh,
        provisionalHumidityPct: lot.provisionalHumidityPct,
        officialHumidityPct: null,
        provisionalTms: lot.tms,
        officialTms: lot.tms,
        availableTms: lot.tms,
        primaryElementSymbol: MES_DEMO_SCENARIO.circuit.primaryElementSymbol,
        gradePct: lot.cuGradePct,
        commercialStatus: lot.initialStatus,
        certificateCode: null,
      };
      this.lots.set(record.lotId, record);

      this.appendMovement({
        warehouseId: record.warehouseId,
        lotId: record.lotId,
        type: "ENTRADA",
        deltaTms: record.provisionalTms,
        referenceCode: record.lotCode,
        occurredAt: new Date(record.recordedAtMs),
      });
    }
  }

  private toDto(lot: MutableConcentrateLot): ConcentrateProductionLotDto {
    return Object.freeze({
      lotId: lot.lotId,
      lotCode: lot.lotCode,
      circuitId: lot.circuitId,
      circuitCode: lot.circuitCode,
      warehouseId: lot.warehouseId,
      warehouseCode: lot.warehouseCode,
      recordedAt: new Date(lot.recordedAtMs),
      tmh: lot.tmh,
      provisionalHumidityPct: lot.provisionalHumidityPct,
      officialHumidityPct: lot.officialHumidityPct,
      provisionalTms: lot.provisionalTms,
      officialTms: lot.officialTms,
      availableTms: lot.availableTms,
      primaryElementSymbol: lot.primaryElementSymbol,
      gradePct: lot.gradePct,
      commercialStatus: lot.commercialStatus,
      certificateCode: lot.certificateCode,
    });
  }

  getLotById(lotId: string): ConcentrateProductionLotDto | null {
    const lot = this.lots.get(lotId);
    return lot ? this.toDto(lot) : null;
  }

  listAllLots(): ReadonlyArray<ConcentrateProductionLotDto> {
    const list = Array.from(this.lots.values())
      .sort((a, b) => a.recordedAtMs - b.recordedAtMs || a.lotCode.localeCompare(b.lotCode))
      .map((lot) => this.toDto(lot));
    return Object.freeze(list);
  }

  getPendingCertificationLots(): ReadonlyArray<ConcentrateProductionLotDto> {
    const list = Array.from(this.lots.values())
      .filter((lot) => lot.commercialStatus === "PENDIENTE_CERTIFICACION")
      .sort((a, b) => a.recordedAtMs - b.recordedAtMs || a.lotCode.localeCompare(b.lotCode))
      .map((lot) => this.toDto(lot));
    return Object.freeze(list);
  }

  getWarehouseBalance(warehouseId: string): WarehouseBalanceDto | null {
    const warehouse = MES_DEMO_SCENARIO.warehouse;
    if (warehouseId !== warehouse.id && warehouseId !== warehouse.code) {
      return null;
    }

    const balance = sum(
      this.movements
        .filter((m) => m.warehouseId === warehouse.id)
        .map((m) => m.deltaTms),
    );

    return Object.freeze({
      warehouseId: warehouse.id,
      warehouseCode: warehouse.code,
      primaryElementSymbol: warehouse.primaryElementSymbol,
      balanceTms: toDecimalString(balance, 4),
      maxCapacityTms: warehouse.maxCapacityTms,
    });
  }

  getMovements(): ReadonlyArray<SeededWarehouseMovement> {
    return Object.freeze(
      this.movements.map((m) =>
        Object.freeze({
          ...m,
          occurredAt: new Date(m.occurredAt.getTime()),
        }),
      ),
    );
  }

  appendMovement(input: {
    readonly warehouseId: string;
    readonly lotId: string;
    readonly type: SeededWarehouseMovementType;
    readonly deltaTms: DecimalString;
    readonly referenceCode: string;
    readonly occurredAt: Date;
  }): SeededWarehouseMovement {
    this.movementSequence += 1;
    const movement: SeededWarehouseMovement = Object.freeze({
      movementId: `MOV-SEED-${String(this.movementSequence).padStart(4, "0")}`,
      warehouseId: input.warehouseId,
      lotId: input.lotId,
      type: input.type,
      deltaTms: toDecimalString(input.deltaTms, 4),
      referenceCode: input.referenceCode,
      occurredAt: new Date(input.occurredAt.getTime()),
    });
    this.movements.push(movement);
    return movement;
  }

  applyCertificationUpdate(input: {
    readonly lotId: string;
    readonly outcome: "LIBERADO_PARA_VENTA" | "EN_CUARENTENA_COMERCIAL";
    readonly officialHumidityPct: DecimalString;
    readonly certificateCode: string;
    readonly officialTms: DecimalString;
    readonly availableTms: DecimalString;
    readonly deltaTmsForLedger: DecimalString | null;
    readonly occurredAt: Date;
  }): {
    readonly previous: ConcentrateProductionLotDto;
    readonly next: ConcentrateProductionLotDto;
  } {
    const lot = this.lots.get(input.lotId);
    if (!lot) {
      throw new Error(`Lote no encontrado en store interno: ${input.lotId}`);
    }

    const previous = this.toDto(lot);
    lot.commercialStatus = input.outcome;
    lot.officialHumidityPct = toDecimalString(input.officialHumidityPct, 4);
    lot.certificateCode = input.certificateCode;
    lot.officialTms = toDecimalString(input.officialTms, 4);
    lot.availableTms = toDecimalString(input.availableTms, 4);

    if (input.deltaTmsForLedger !== null) {
      this.appendMovement({
        warehouseId: lot.warehouseId,
        lotId: lot.lotId,
        type: "AJUSTE",
        deltaTms: input.deltaTmsForLedger,
        referenceCode: input.certificateCode,
        occurredAt: input.occurredAt,
      });
    }

    return {
      previous,
      next: this.toDto(lot),
    };
  }

  applyDispatchExit(input: {
    readonly dispatchCode: string;
    readonly lotTotals: ReadonlyArray<{ readonly lotId: string; readonly totalTms: DecimalString }>;
    readonly occurredAt: Date;
  }): ReadonlyArray<{
    readonly previous: ConcentrateProductionLotDto;
    readonly next: ConcentrateProductionLotDto;
  }> {
    const results: Array<{
      readonly previous: ConcentrateProductionLotDto;
      readonly next: ConcentrateProductionLotDto;
    }> = [];

    for (const allocation of input.lotTotals) {
      const lot = this.lots.get(allocation.lotId);
      if (!lot) {
        throw new Error(`Lote no encontrado en store interno: ${allocation.lotId}`);
      }

      const previous = this.toDto(lot);
      const nextAvailable = toDecimalString(
        dec(lot.availableTms).minus(dec(allocation.totalTms)),
        4,
      );
      lot.availableTms = nextAvailable;
      if (dec(nextAvailable).isZero()) {
        lot.commercialStatus = "DESPACHADO";
      }

      this.appendMovement({
        warehouseId: lot.warehouseId,
        lotId: lot.lotId,
        type: "SALIDA",
        deltaTms: toDecimalString(dec(allocation.totalTms).negated(), 4),
        referenceCode: input.dispatchCode,
        occurredAt: input.occurredAt,
      });

      results.push({
        previous,
        next: this.toDto(lot),
      });
    }

    return Object.freeze(results);
  }
}
