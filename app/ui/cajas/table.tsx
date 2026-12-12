import type { BoxesTable, BoxView } from "@/app/lib/definitions";
import { Badge } from "@/app/ui/badge";
import clsx from "clsx";
import Link from "next/link";
import { BOX_STATUS_LABEL, BOX_STATUS_TONE, boxInks } from "./box-status";

const COLS =
  "md:grid md:grid-cols-[minmax(110px,0.9fr)_minmax(0,1.4fr)_112px_minmax(0,1.1fr)_64px_104px] md:gap-3.5";

const EMPTY: Record<BoxView, string> = {
  todas: "No hay cajas registradas.",
  APPROVED: "No hay cajas aprobadas.",
  PENDING: "No hay cajas pendientes de aprobar.",
  OBSOLETE: "No hay cajas obsoletas.",
};

// Cajas · lista. Cada fila abre la ficha a un lado (?caja=); en celular la ficha sale arriba.
export default function CajasTable({
  boxes,
  selected,
  hrefFor,
  query,
  view,
}: {
  boxes: BoxesTable[];
  selected?: string;
  hrefFor: (symbol: string) => string;
  query: string;
  view: BoxView;
}) {
  return (
    <section className="overflow-hidden rounded-lg border border-line bg-surface-raised lg:min-h-0 lg:overflow-y-auto">
      <div
        className={clsx(
          "hidden border-b border-line bg-surface-sunken px-[18px] py-2.5 text-[11px] font-bold uppercase tracking-[0.06em] text-ink-muted md:sticky md:top-0 md:z-10",
          COLS
        )}
      >
        <span>Símbolo</span>
        <span>Cliente</span>
        <span>Lámina (cm)</span>
        <span>Material</span>
        <span>Tintas</span>
        <span>Estado</span>
      </div>
      {boxes.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-ink-muted">
          {query ? `Ninguna caja coincide con “${query}”.` : EMPTY[view]}
        </p>
      ) : (
        <ul>
          {boxes.map((box) => {
            const active = box.symbol === selected;
            const inks = boxInks(box.inks).length;
            return (
              <li key={box._id}>
                <Link
                  href={hrefFor(box.symbol)}
                  aria-current={active ? "true" : undefined}
                  className={clsx(
                    "flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-4 py-[11px] text-[13px] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus md:px-[18px]",
                    COLS,
                    active ? "bg-primary-soft shadow-[inset_3px_0_0_rgb(var(--primary))]" : "hover:bg-surface"
                  )}
                >
                  <span className="font-mono font-semibold text-primary">{box.symbol}</span>
                  <span className="min-w-0 truncate md:order-none">{box.client}</span>
                  <span className="ml-auto md:hidden">
                    <Badge tone={BOX_STATUS_TONE[box.status]}>{BOX_STATUS_LABEL[box.status]}</Badge>
                  </span>
                  <span className="w-full font-mono text-xs text-ink-muted md:w-auto md:text-[13px] md:text-ink">
                    {box.length} × {box.width}
                    <span className="md:hidden"> · {box.flute} · {box.liner} · ECT {box.ect}</span>
                  </span>
                  <span className="hidden text-ink-muted md:block">
                    {box.flute} · {box.liner} · ECT {box.ect}
                  </span>
                  <span className="hidden md:block">{inks ? inks : "—"}</span>
                  <span className="hidden md:block">
                    <Badge tone={BOX_STATUS_TONE[box.status]}>{BOX_STATUS_LABEL[box.status]}</Badge>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
