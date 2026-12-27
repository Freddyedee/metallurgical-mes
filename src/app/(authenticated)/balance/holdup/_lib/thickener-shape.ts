/**
 * Coordenadas del dibujo del espesador, a escala: mismo factor en horizontal y vertical.
 * Cono inferior y cilindro superior; la cama se mide desde el vértice del cono.
 */
import type { ThickenerGeometry } from "@/modules/balance/domain/holdup/bed-volume";
import { MesDecimal, dec, toDecimalString, type DecimalString } from "@/shared/decimal/decimal";

import { formatDecimal } from "./number-format";
import { maxBedLevel } from "./messages";

const DRAWING_WIDTH = 240;
const MARGIN = 16;
const LABEL_WIDTH = 96;

export interface ThickenerShape {
  readonly viewBox: string;
  readonly outline: string;
  readonly bed: string;
  readonly bedY: string;
  readonly maxY: string;
  readonly left: string;
  readonly right: string;
  readonly labelX: string;
  readonly bedLabel: string;
  readonly maxLabel: string;
}

const text = (value: MesDecimal) => toDecimalString(value, 2);

export function toThickenerShape(geometry: ThickenerGeometry, bedHeightM: DecimalString): ThickenerShape {
  const scale = dec(DRAWING_WIDTH).dividedBy(dec(geometry.diameterM));
  const cylinder = dec(geometry.cylinderHeightM).times(scale);
  const cone = dec(geometry.coneHeightM).times(scale);
  const level = dec(bedHeightM).times(scale);
  const left = dec(MARGIN);
  const right = left.plus(DRAWING_WIDTH);
  const center = left.plus(DRAWING_WIDTH / 2);
  const top = dec(MARGIN);
  const coneTop = top.plus(cylinder);
  const tip = coneTop.plus(cone);
  const bedY = tip.minus(level);
  const point = (x: MesDecimal, y: MesDecimal) => `${text(x)},${text(y)}`;

  // Dentro del cono la superficie es más estrecha que el diámetro.
  const inCone = level.lessThanOrEqualTo(cone);
  const halfWidth = inCone ? dec(DRAWING_WIDTH / 2).times(level).dividedBy(cone) : dec(DRAWING_WIDTH / 2);
  const surface = [point(center.minus(halfWidth), bedY), point(center.plus(halfWidth), bedY)];
  const bed = inCone
    ? [point(center, tip), surface[1], surface[0]]
    : [point(center, tip), point(right, coneTop), surface[1], surface[0], point(left, coneTop)];

  const maxLabel = maxBedLevel(geometry);
  const maxY = tip.minus(dec(maxLabel.replaceAll(".", "").replace(",", ".")).times(scale));

  return {
    viewBox: `0 0 ${text(right.plus(LABEL_WIDTH))} ${text(tip.plus(MARGIN))}`,
    outline: [point(left, top), point(left, coneTop), point(center, tip), point(right, coneTop), point(right, top)].join(" "),
    bed: bed.join(" "),
    bedY: text(bedY),
    maxY: text(maxY),
    left: text(left),
    right: text(right),
    labelX: text(right.plus(6)),
    bedLabel: `nivel ${formatDecimal(bedHeightM)} m`,
    maxLabel: `máx ${maxLabel} m`,
  };
}
