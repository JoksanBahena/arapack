import type { Purchase, PurchaseStatus, PurchaseView } from "@/app/lib/definitions";
import type { BadgeTone } from "@/app/ui/badge";

export const STATUS_LABEL: Record<PurchaseStatus, string> = {
  ABIERTO: "Abierta",
  PARCIAL: "Entrega parcial",
  COMPLETADO: "Completada",
  CANCELADO: "Cancelada",
};

export const STATUS_TONE: Record<PurchaseStatus, BadgeTone> = {
  ABIERTO: "primary",
  PARCIAL: "accent",
  COMPLETADO: "success",
  CANCELADO: "neutral",
};

export const VIEWS: { id: PurchaseView; label: string }[] = [
  { id: "activas", label: "Activas" },
  { id: "retrasadas", label: "Retrasadas" },
  { id: "semana", label: "Entregan esta semana" },
  { id: "completadas", label: "Completadas" },
  { id: "canceladas", label: "Canceladas" },
  { id: "todas", label: "Todas" },
];

export function parseView(value?: string): PurchaseView {
  return VIEWS.some((v) => v.id === value) ? (value as PurchaseView) : "activas";
}

export const isClosed = (p: Pick<Purchase, "status">) =>
  p.status === "COMPLETADO" || p.status === "CANCELADO";

/** Días entre hoy y la fecha (AAAA-MM-DD…), contando por día: negativo = ya pasó. */
export function daysUntil(dateStr: string | null | undefined, today: string) {
  if (!dateStr) return null;
  const target = Date.UTC(+dateStr.slice(0, 4), +dateStr.slice(5, 7) - 1, +dateStr.slice(8, 10));
  const base = Date.UTC(+today.slice(0, 4), +today.slice(5, 7) - 1, +today.slice(8, 10));
  return Math.round((target - base) / 86_400_000);
}

export type DueTone = "danger" | "warning" | "muted";

/** Qué tan cerca (o atrasada) está la entrega de una orden viva. Null si ya está cerrada. */
export function dueInfo(p: Purchase, today: string): { text: string; tone: DueTone } | null {
  if (isClosed(p)) return null;
  if (p.missing_quantity <= 0) return { text: "Falta marcar la entrega", tone: "warning" };
  const d = daysUntil(p.estimated_delivery_date, today);
  if (d === null) return { text: "Sin fecha de entrega", tone: "warning" };
  if (d < 0) return { text: `${-d} ${d === -1 ? "día" : "días"} tarde`, tone: "danger" };
  if (d === 0) return { text: "Hoy", tone: "warning" };
  return { text: d === 1 ? "mañana" : `en ${d} días`, tone: d <= 2 ? "warning" : "muted" };
}

export const DUE_TEXT: Record<DueTone, string> = {
  danger: "text-danger",
  warning: "text-warning",
  muted: "text-ink-muted font-medium",
};

/** Piezas enviadas (salieron de planta) y entregadas (el cliente ya las recibió). */
export function shippedQuantities(p: Purchase) {
  const sent = Math.max(0, p.quantity - p.missing_quantity);
  const delivered = p.delivery_dates
    .filter((d) => d.finish_shipping_date)
    .reduce((sum, d) => sum + d.quantity, 0);
  return { sent, delivered };
}

export const pct = (part: number, total: number) =>
  total > 0 ? Math.min(100, Math.round((part / total) * 100)) : 0;
