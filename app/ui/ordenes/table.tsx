import { fetchFilteredPurchases } from "@/app/lib/data";
import type { PurchasesTable, PurchaseView } from "@/app/lib/definitions";
import { formatDateToLocal, formatNumber } from "@/app/lib/utils";
import { Badge } from "@/app/ui/badge";
import clsx from "clsx";
import Link from "next/link";
import { DUE_TEXT, dueInfo, pct, shippedQuantities, STATUS_LABEL, STATUS_TONE } from "./order-status";

const COLS = "md:grid md:grid-cols-[136px_minmax(0,1.4fr)_96px_minmax(0,1.2fr)_132px_124px] md:gap-4";

function ProgressBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <>
      <span>{label}</span>
      <span className="h-1.5 overflow-hidden rounded-full bg-surface-sunken" aria-hidden="true">
        <span className={clsx("block h-full", color)} style={{ width: `${value}%` }} />
      </span>
      <span className="text-right font-mono text-[11px]">{value}%</span>
    </>
  );
}

function Row({ purchase: p, today }: { purchase: PurchasesTable; today: string }) {
  const due = dueInfo(p, today);
  const { sent } = shippedQuantities(p);
  const produced = pct(p.produced_quantity, p.quantity);
  const shipped = pct(sent, p.quantity);
  return (
    <li>
      <Link
        href={`/dashboard/ordenes/${encodeURIComponent(p.arapack_lot)}`}
        className={clsx(
          "flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-line px-4 py-3 text-[13px] hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus md:px-5",
          COLS
        )}
      >
        <span className="min-w-0">
          <span className="block font-mono text-[13px] font-semibold text-primary">{p.arapack_lot}</span>
          <span className="text-xs text-ink-muted">{p.order_number}</span>
        </span>
        <span className="order-first w-full md:order-none md:w-auto md:min-w-0">
          <span className="flex items-center justify-between gap-2 md:block">
            <span className="block truncate font-semibold text-ink">{p.client}</span>
            <span className="md:hidden">
              <Badge tone={STATUS_TONE[p.status]}>{STATUS_LABEL[p.status]}</Badge>
            </span>
          </span>
          <span className="text-xs text-ink-muted">
            {p.symbol} · {p.repetition_new}
          </span>
        </span>
        <span className="font-mono text-[13px] md:text-right">{formatNumber(p.quantity)} pzas</span>
        <span className="order-last grid w-full grid-cols-[72px_1fr_36px] items-center gap-x-2 gap-y-1 text-[11px] text-ink-muted md:order-none md:w-auto">
          <ProgressBar label="Producido" value={produced} color="bg-primary" />
          <ProgressBar label="Enviado" value={shipped} color="bg-success" />
        </span>
        <span className="ml-auto text-right md:ml-0 md:text-left">
          <span className="block">{formatDateToLocal(p.estimated_delivery_date)}</span>
          {due && <span className={clsx("text-xs font-bold", DUE_TEXT[due.tone])}>{due.text}</span>}
        </span>
        <span className="hidden md:block">
          <Badge tone={STATUS_TONE[p.status]}>{STATUS_LABEL[p.status]}</Badge>
        </span>
      </Link>
    </li>
  );
}

const EMPTY: Record<PurchaseView, string> = {
  activas: "No hay órdenes activas.",
  retrasadas: "Ninguna orden va retrasada.",
  semana: "Ninguna orden se entrega en los próximos 7 días.",
  completadas: "Todavía no hay órdenes completadas.",
  canceladas: "No hay órdenes canceladas.",
  todas: "No hay órdenes registradas.",
};

// Órdenes · lista. En pantalla ancha es una tabla; en celular cada orden es una tarjeta.
export default async function OrdenesTable({
  query,
  currentPage,
  view,
  today,
}: {
  query: string;
  currentPage: number;
  view: PurchaseView;
  today: string;
}) {
  const data = await fetchFilteredPurchases(query, currentPage, view);

  return (
    <section className="overflow-hidden rounded-lg border border-line bg-surface-raised md:min-h-0 md:flex-1 md:overflow-y-auto">
      <div
        className={clsx(
          "hidden border-b border-line bg-surface-sunken px-5 py-2.5 md:sticky md:top-0 md:z-10 text-[11px] font-bold uppercase tracking-[0.06em] text-ink-muted",
          COLS
        )}
      >
        <span>Lote · orden</span>
        <span>Cliente · caja</span>
        <span className="text-right">Cantidad</span>
        <span>Avance</span>
        <span>Entrega</span>
        <span>Estado</span>
      </div>
      {data.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-ink-muted">
          {query ? `Ninguna orden coincide con “${query}”.` : EMPTY[view]}
        </p>
      ) : (
        <ul>
          {data.map((purchase) => (
            <Row key={purchase._id} purchase={purchase} today={today} />
          ))}
        </ul>
      )}
    </section>
  );
}
