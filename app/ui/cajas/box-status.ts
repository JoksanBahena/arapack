import type { BoxStatus, BoxView } from "@/app/lib/definitions";
import type { BadgeTone } from "@/app/ui/badge";

export const BOX_STATUS_LABEL: Record<BoxStatus, string> = {
  APPROVED: "Aprobada",
  PENDING: "Pendiente",
  OBSOLETE: "Obsoleta",
};

export const BOX_STATUS_TONE: Record<BoxStatus, BadgeTone> = {
  APPROVED: "success",
  PENDING: "warning",
  OBSOLETE: "neutral",
};

export const BOX_VIEWS: { id: BoxView; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "APPROVED", label: "Aprobadas" },
  { id: "PENDING", label: "Pendientes" },
  { id: "OBSOLETE", label: "Obsoletas" },
];

export function parseBoxView(value?: string): BoxView {
  return BOX_VIEWS.some((v) => v.id === value) ? (value as BoxView) : "todas";
}

/** Tintas que tiene la caja, sin los espacios vacíos. */
export function boxInks(inks: Record<string, string | null | undefined>): string[] {
  return Object.values(inks ?? {}).filter((ink): ink is string => !!ink);
}

/** Color aproximado para mostrar una tinta por su nombre ("Azul GCMI 30" → azul). */
const INK_COLORS: [RegExp, string][] = [
  [/amarillo/i, "#F2C318"],
  [/naranja/i, "#F07D1A"],
  [/rojo|patitos/i, "#D52B1E"],
  [/vino/i, "#7A1F35"],
  [/magenta/i, "#C8137C"],
  [/rosa/i, "#E86FA6"],
  [/morado|violeta|purple/i, "#6B3FA0"],
  [/azul/i, "#1F4E9C"],
  [/verde/i, "#00843D"],
  [/caf[eé]/i, "#6B4423"],
  [/gris/i, "#8C8FA3"],
  [/negro/i, "#1E1E1E"],
  [/blanco/i, "#FFFFFF"],
];

export function inkColor(name: string): string {
  return INK_COLORS.find(([pattern]) => pattern.test(name))?.[1] ?? "#B99675";
}
