import type { BoxCounts, BoxView } from "@/app/lib/definitions";
import clsx from "clsx";
import Link from "next/link";
import { BOX_VIEWS } from "./box-status";

// Cajas · filtro por estado. Como en Órdenes, el filtro vive en la URL (?estado=).
export default function BoxStatusTabs({
  view,
  counts,
  query,
}: {
  view: BoxView;
  counts: BoxCounts;
  query: string;
}) {
  return (
    <nav
      aria-label="Filtrar por estado"
      className="-mx-4 flex flex-none gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
    >
      {BOX_VIEWS.map(({ id, label }) => {
        const active = id === view;
        const params = new URLSearchParams();
        if (id !== "todas") params.set("estado", id);
        if (query) params.set("query", query);
        return (
          <Link
            key={id}
            href={`/dashboard/cajas?${params.toString()}`}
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
                active
                  ? "bg-white/20 text-white"
                  : id === "PENDING" && counts.PENDING > 0
                    ? "bg-warning-soft text-warning"
                    : "bg-surface-sunken text-ink-muted"
              )}
            >
              {counts[id]}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
