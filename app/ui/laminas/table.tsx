import type { SheetsTable, SheetView } from "@/app/lib/definitions";
import { Badge } from "@/app/ui/badge";
import clsx from "clsx";
import Link from "next/link";
import ActiveToggle from "./active-toggle";
import { ectText, papersTotal } from "./sheet-status";

const COLS = "md:grid md:grid-cols-[84px_84px_minmax(0,1.3fr)_88px_minmax(0,1fr)] md:gap-3.5";

const EMPTY: Record<SheetView, string> = {
  todos: "No hay rollos registrados.",
  activos: "No hay rollos activos: el programa no podrá asignar ninguna caja.",
  inactivos: "No hay rollos inactivos.",
};

// Láminas · lista de rollos. Cada fila abre la ficha a un lado (?rollo=); el interruptor
// activa o apaga el rollo sin abrirla.
export default function LaminasTable({
  sheets,
  fitCounts,
  selected,
  hrefFor,
  canEdit,
  query,
  view,
}: {
  sheets: SheetsTable[];
  fitCounts: Record<string, number>;
  selected?: string;
  hrefFor: (id: string) => string;
  canEdit: boolean;
  query: string;
  view: SheetView;
}) {
  return (
    <section className="overflow-hidden rounded-lg border border-line bg-surface-raised lg:min-h-0 lg:overflow-y-auto">
      <div className="hidden border-b border-line bg-surface-sunken text-[11px] font-bold uppercase tracking-[0.06em] text-ink-muted md:sticky md:top-0 md:z-10 md:flex">
        <div className={clsx("flex-1 px-[18px] py-2.5", COLS)}>
          <span>Ancho</span>
          <span>ECT</span>
          <span>Papeles (g/m²)</span>
          <span>Velocidad</span>
          <span>Cajas que caben</span>
        </div>
        <span className="w-[76px] flex-none py-2.5">Activo</span>
      </div>
      {sheets.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-ink-muted">
          {query ? `Ningún rollo coincide con “${query}”.` : EMPTY[view]}
        </p>
      ) : (
        <ul>
          {sheets.map((s) => {
            const active = s._id === selected;
            const fits = fitCounts[s._id];
            return (
              <li
                key={s._id}
                className={clsx(
                  "flex items-center border-b border-line",
                  active ? "bg-primary-soft shadow-[inset_3px_0_0_rgb(var(--primary))]" : "hover:bg-surface",
                  !s.status && "text-ink-muted"
                )}
              >
                <Link
                  href={hrefFor(s._id)}
                  aria-current={active ? "true" : undefined}
                  className={clsx(
                    "flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-0.5 px-4 py-3 text-[13px] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus md:items-center md:px-[18px]",
                    COLS
                  )}
                >
                  <span className={clsx("font-display text-base font-bold", s.status ? "text-primary" : "text-ink-muted")}>
                    {s.roll_width} cm
                  </span>
                  <span className="font-mono text-xs">ECT {ectText(s.ect)}</span>
                  <span className="w-full text-ink-muted md:w-auto">
                    {s.p1} · {s.p2} · {s.p3} <b className="text-ink">= {papersTotal(s)}</b>
                    <span className="md:hidden"> · {s.speed} m/min · {fits ?? "—"} cajas</span>
                  </span>
                  <span className="hidden md:block">{s.speed} m/min</span>
                  <span className={clsx("hidden md:block", fits === 0 && "font-semibold text-danger")}>
                    {fits === undefined ? "—" : `${fits} ${fits === 1 ? "caja" : "cajas"}`}
                  </span>
                </Link>
                <span className="flex w-[76px] flex-none justify-start pr-4">
                  {canEdit ? (
                    <ActiveToggle id={s._id} active={s.status} label={`Rollo ${s.roll_width} cm activo`} />
                  ) : (
                    <Badge tone={s.status ? "success" : "neutral"}>{s.status ? "Activo" : "Inactivo"}</Badge>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
