import type { ThickenerShape } from "../_lib/thickener-shape";

/** Silueta a escala. El nivel máximo es línea discontinua: no depende del color. */
export function ThickenerDiagram({
  shape,
  caption,
}: {
  readonly shape: ThickenerShape;
  readonly caption: string;
}) {
  return (
    <figure className="max-w-md">
      <svg viewBox={shape.viewBox} role="img" aria-label={`${caption}; ${shape.bedLabel}, ${shape.maxLabel}`} className="w-full">
        <polygon points={shape.bed} className="fill-slate-400" />
        <polyline points={shape.outline} fill="none" strokeWidth="2" className="stroke-slate-800" />
        <line x1={shape.left} x2={shape.right} y1={shape.maxY} y2={shape.maxY} strokeDasharray="6 4" className="stroke-red-700" />
        <line x1={shape.left} x2={shape.right} y1={shape.bedY} y2={shape.bedY} className="stroke-slate-800" />
        <text x={shape.labelX} y={shape.maxY} dominantBaseline="middle" className="fill-red-700 text-[11px]">
          {shape.maxLabel}
        </text>
        <text x={shape.labelX} y={shape.bedY} dominantBaseline="middle" className="fill-slate-900 text-[11px]">
          {shape.bedLabel}
        </text>
      </svg>
      <figcaption className="text-sm text-slate-600">
        {caption}. Gris: cama de concentrado. Línea discontinua: nivel máximo.
      </figcaption>
    </figure>
  );
}
