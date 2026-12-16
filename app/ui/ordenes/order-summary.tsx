import { formatCurrency, formatNumber } from "@/app/lib/utils";
import { CalendarDaysIcon, ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { daysUntil } from "./order-status";

export type SummaryLine = {
  symbol: string;
  lot: string;
  quantity: number;
  unitCost: number;
  /** AAAA-MM-DD */
  delivery: string;
  hasSheet: boolean;
};

const IVA = 0.16;

/** "mar 22 dic". A mediodía: con solo la fecha, JavaScript la toma en UTC y daría el día anterior. */
const shortDate = (day: string) =>
  new Intl.DateTimeFormat("es-MX", { weekday: "short", day: "numeric", month: "short" })
    .format(new Date(`${day}T12:00:00`))
    .replace(",", "");

function inDays(days: number | null) {
  if (days === null) return "";
  if (days < 0) return "ya pasó";
  return days === 0 ? "hoy" : days === 1 ? "mañana" : `en ${days} días`;
}

// Nueva orden · resumen para revisar antes de registrar (dentro de la confirmación).
// Lo que más se equivoca al capturar (piezas, entrega y total) va en grande.
export default function OrderSummary({
  orderNumber,
  client,
  lines,
  today,
}: {
  orderNumber: string;
  client: string;
  lines: SummaryLine[];
  today: string;
}) {
  const subtotal = lines.reduce((sum, l) => sum + l.quantity * l.unitCost, 0);
  return (
    <div className="text-ink">
      <dl className="flex flex-wrap gap-x-8 gap-y-2">
        <div>
          <dt className="text-xs text-ink-muted">Cliente</dt>
          <dd className="font-semibold">{client}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink-muted">Orden de compra</dt>
          <dd className="break-all font-semibold">{orderNumber}</dd>
        </div>
      </dl>

      <ul className="mt-4 flex max-h-[38vh] flex-col gap-2 overflow-y-auto">
        {lines.map((line) => {
          const days = daysUntil(line.delivery, today);
          const soon = days !== null && days <= 2;
          return (
            <li key={line.lot} className="flex-none rounded-lg border border-line bg-surface px-4 py-3">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="break-words font-display text-base font-bold text-primary">{line.symbol}</p>
                  <p className="text-xs text-ink-muted">
                    Lote <span className="font-mono">{line.lot}</span>
                  </p>
                </div>
                <p className="flex-none text-right font-display text-xl font-bold leading-6">
                  {formatNumber(line.quantity)}
                  <span className="ml-1 font-sans text-[13px] font-normal text-ink-muted">pzas</span>
                </p>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line pt-2.5 text-[13px]">
                <p className="flex items-center gap-1.5">
                  <CalendarDaysIcon className="h-4 w-4 flex-none text-ink-muted" aria-hidden="true" />
                  <span>
                    Entrega <b>{shortDate(line.delivery)}</b>{" "}
                    <span className={clsx(soon ? "font-semibold text-warning" : "text-ink-muted")}>
                      ({inDays(days)})
                    </span>
                  </span>
                </p>
                <p className="text-ink-muted">
                  {formatCurrency(line.unitCost)} c/u ={" "}
                  <b className="text-ink">{formatCurrency(line.quantity * line.unitCost)}</b>
                </p>
              </div>
              {!line.hasSheet && (
                <p className="mt-2 flex items-center gap-1.5 text-[13px] font-semibold text-warning">
                  <ExclamationTriangleIcon className="h-4 w-4 flex-none" aria-hidden="true" />
                  No hay una lámina activa para esta caja
                </p>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex items-center justify-between gap-4 rounded-lg bg-primary-soft px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-primary-ink">Total con IVA</p>
          <p className="text-xs text-ink-muted">
            {formatCurrency(subtotal)} + {formatCurrency(subtotal * IVA)} de IVA
          </p>
        </div>
        <p className="font-display text-2xl font-bold text-primary">{formatCurrency(subtotal * (1 + IVA))}</p>
      </div>
    </div>
  );
}
