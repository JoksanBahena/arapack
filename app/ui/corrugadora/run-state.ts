import type { ProductionRun } from "@/app/lib/definitions";

/** Una corrida lógica: puede tener varios segmentos si se parte en varios días. */
export type RunGroup = { key: string; segments: ProductionRun[]; produced: boolean; locked: boolean };

/**
 * Estado que se muestra de cada segmento. El backend solo guarda PROGRAMADA o PRODUCIDA;
 * "en producción", "siguiente" y "sin marcar" se deducen comparando el horario con la hora actual.
 */
export type RunState = "produced" | "running" | "next" | "overdue" | "refile" | "scheduled";

export const STATE_LABEL: Record<RunState, string> = {
  produced: "Producida",
  running: "En producción",
  next: "Siguiente",
  overdue: "Sin marcar",
  refile: "Refile por autorizar",
  scheduled: "Programada",
};

export const STATE_CLASSES: Record<RunState, string> = {
  produced: "bg-success-soft text-success",
  running: "bg-accent text-accent-foreground",
  next: "bg-primary-soft text-primary-ink",
  overdue: "bg-warning-soft text-warning",
  refile: "bg-warning-soft text-warning",
  scheduled: "bg-surface-sunken text-ink-muted",
};

export const dayOf = (segment: ProductionRun) => segment.scheduled_date.slice(0, 10);

export function groupRuns(runs: ProductionRun[]): RunGroup[] {
  const groups = new Map<string, ProductionRun[]>();
  for (const run of [...runs].sort((a, b) => a.sequence - b.sequence)) {
    groups.set(run.run_key, [...(groups.get(run.run_key) ?? []), run]);
  }
  return [...groups.entries()].map(([key, segments]) => ({
    key,
    segments,
    produced: segments.every((s) => s.status === "PRODUCIDA"),
    // Una corrida con algún segmento producido ya no se mueve ni se quita.
    locked: segments.some((s) => s.status === "PRODUCIDA"),
  }));
}

/** Estado de cada segmento (por _id). Con `now` null (antes de montar) no se deduce nada por horario. */
export function segmentStates(runs: ProductionRun[], now: number | null, today: string) {
  const states = new Map<string, RunState>();
  const byStart = [...runs].sort(
    (a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
  );
  let nextMarked = false;
  for (const s of byStart) {
    const start = new Date(s.start_time).getTime();
    const end = new Date(s.end_time).getTime();
    const fallback: RunState = s.authorized_refile ? "refile" : "scheduled";
    let state: RunState;
    if (s.status === "PRODUCIDA") state = "produced";
    else if (now === null) state = fallback;
    else if (start <= now && now < end) state = "running";
    else if (end <= now) state = "overdue";
    else if (!nextMarked && dayOf(s) === today) {
      state = "next";
      nextMarked = true;
    } else state = fallback;
    if (start > (now ?? Infinity) && state !== "produced") nextMarked = true;
    states.set(s._id, state);
  }
  return states;
}

/** Avance (0–1) por tiempo transcurrido de un segmento en producción. */
export function timeProgress(segment: ProductionRun, now: number | null) {
  if (now === null) return 0;
  const start = new Date(segment.start_time).getTime();
  const end = new Date(segment.end_time).getTime();
  return Math.min(1, Math.max(0, (now - start) / (end - start)));
}
