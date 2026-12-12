import { Backorder } from "@/app/lib/definitions";
import { formatNumber } from "@/app/lib/utils";
import clsx from "clsx";
import Link from "next/link";

// Inicio · lista compacta de órdenes retrasadas (la más atrasada primero).
export default function Backorders({ backorders }: { backorders: Backorder[] }) {
  const sorted = [...backorders].sort((a, b) => b.delivery_delay_days - a.delivery_delay_days);
  return (
    <section className="rounded-lg border border-line bg-surface-raised pb-2 pt-5">
      <h2 className="mx-6 mb-2 font-display text-base font-bold">Retrasadas</h2>
      {sorted.length === 0 ? (
        <p className="mx-6 mb-3 rounded-md bg-success-soft px-3 py-2.5 text-sm font-semibold text-success">
          No hay órdenes retrasadas
        </p>
      ) : (
        <ul>
          {sorted.map((order) => (
            <li key={order.arapack_lot}>
              <Link
                href={`/dashboard/ordenes/${order.arapack_lot}`}
                className="flex justify-between gap-2 border-t border-line px-6 py-2.5 hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
              >
                <span>
                  <span className="block font-mono text-[13px] text-ink">{order.arapack_lot}</span>
                  <span className="text-xs text-ink-muted">
                    {order.missing_quantity > 0
                      ? `Faltan ${formatNumber(order.missing_quantity)} de ${formatNumber(order.quantity)} pzas`
                      : "Falta marcar la entrega"}
                  </span>
                </span>
                <span
                  className={clsx(
                    "whitespace-nowrap text-[13px] font-bold",
                    order.delivery_delay_days >= 5 ? "text-danger" : "text-warning"
                  )}
                >
                  {order.delivery_delay_days} {order.delivery_delay_days === 1 ? "día" : "días"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
