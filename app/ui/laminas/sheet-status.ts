import type { Sheet, SheetView } from "@/app/lib/definitions";

export const SHEET_VIEWS: { id: SheetView; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "activos", label: "Activos" },
  { id: "inactivos", label: "Inactivos" },
];

export function parseSheetView(value?: string): SheetView {
  return SHEET_VIEWS.some((v) => v.id === value) ? (value as SheetView) : "todos";
}

export const ectText = (ect: number[]) => [...ect].sort((a, b) => a - b).join(" / ");

/** Gramaje total de los tres papeles (así se capturan los rollos de la planta). */
export const papersTotal = (s: Pick<Sheet, "p1" | "p2" | "p3">) => s.p1 + s.p2 + s.p3;
