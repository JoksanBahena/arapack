import type { SheetCounts, SheetView } from "@/app/lib/definitions";
import clsx from "clsx";
import Link from "next/link";
import { SHEET_VIEWS } from "./sheet-status";

// Láminas · filtro por estado (?estado=activos|inactivos).
export default function SheetStatusTabs({
  view,
  counts,
  query,
}: {
  view: SheetView;
  counts: SheetCounts;
  query: string;
}) {
  return (
    <nav aria-label="Filtrar por estado" className="-mx-4 flex flex-none items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {SHEET_VIEWS.map(({ id, label }) => {
        const active = id === view;
        const params = new URLSearchParams();
        if (id !== "todos") params.set("estado", id);
        if (query) params.set("query", query);
        return (
          <Link
            key={id}
            href={`/dashboard/laminas?${params.toString()}`}
            aria-current={active ? "page" : undefined}
            className={clsx(
              "inline-flex h-9 flex-none items-center gap-2 rounded-md border px-3 text-[13px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-line bg-surface-raised text-ink hover:border-border-strong"
            )}
          >
            {label}
            <span
              className={clsx(
                "inline-flex h-5 min-w-[22px] items-center justify-center rounded-full px-1.5 text-[11px]",
                active ? "bg-white/20 text-white" : "bg-surface-sunken text-ink-muted"
              )}
            >
              {counts[id]}
            </span>
          </Link>
        );
      })}
      <span className="ml-auto hidden flex-none text-[13px] text-ink-muted md:inline">
        El programa solo usa los rollos <b className="text-ink">activos</b>
      </span>
    </nav>
  );
}
