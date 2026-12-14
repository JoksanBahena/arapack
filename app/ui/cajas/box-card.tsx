import { ApiError } from "@/app/lib/api";
import { fetchRecentOrders, fetchWildcardsSheetsBySymbol } from "@/app/lib/data";
import type { BoxesTable } from "@/app/lib/definitions";
import { formatDateToLocal, formatNumber } from "@/app/lib/utils";
import { Badge } from "@/app/ui/badge";
import { buttonClasses } from "@/app/ui/button";
import { STATUS_LABEL } from "@/app/ui/ordenes/order-status";
import { XMarkIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import BoxStatusMenu from "./box-status-menu";
import { BOX_STATUS_LABEL, BOX_STATUS_TONE, boxInks, inkColor } from "./box-status";
import SheetDrawing from "./sheet-drawing";

/** Si falla una consulta secundaria, la ficha se muestra igual (sin ocultar sesión vencida). */
function soft<T>(request: Promise<T>): Promise<T | null> {
  return request.catch((error) => {
    if (error instanceof ApiError) return null;
    throw error;
  });
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3 border-t border-line py-[7px] text-[13px]">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="text-right font-semibold">{children}</dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-muted">{title}</h3>
      <div className="mt-1.5">{children}</div>
    </section>
  );
}

// Cajas · ficha de una caja: dibujo de la lámina, material, tintas, en qué rollos se puede correr
// y sus últimas órdenes. Se usa al lado de la lista y en la página de la caja.
export default async function BoxCard({
  box,
  canEdit,
  closeHref,
}: {
  box: BoxesTable;
  canEdit: boolean;
  /** En celular, enlace para cerrar la ficha y volver a la lista. */
  closeHref?: string;
}) {
  const [compat, orders] = await Promise.all([
    soft(fetchWildcardsSheetsBySymbol(box.symbol)),
    soft(fetchRecentOrders(box.symbol)),
  ]);
  const inks = boxInks(box.inks);
  const creases = [box.creases?.r1, box.creases?.r2, box.creases?.r3];
  const href = encodeURIComponent(box.symbol);

  return (
    <article className="flex flex-col gap-4 rounded-lg border border-line bg-surface-raised px-5 py-[18px]">
      <header className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="flex flex-wrap items-center gap-2">
            <span className="font-display text-[22px] font-bold text-primary">{box.symbol}</span>
            <Badge tone={BOX_STATUS_TONE[box.status]}>{BOX_STATUS_LABEL[box.status]}</Badge>
          </h2>
          <p className="mt-0.5 text-[13px] text-ink-muted">
            {box.client} · {box.type}
          </p>
        </div>
        {closeHref && (
          <Link href={closeHref} className="rounded-md p-1.5 text-ink-muted hover:bg-surface-sunken lg:hidden" aria-label="Cerrar ficha">
            <XMarkIcon className="h-5 w-5" />
          </Link>
        )}
      </header>

      <SheetDrawing length={box.length} width={box.width} creases={creases} />

      <dl className="grid grid-cols-1 gap-x-[18px] sm:grid-cols-2">
        <Field label="Flauta">{box.flute}</Field>
        <Field label="Liner">{box.liner}</Field>
        <Field label="ECT">{box.ect}</Field>
        <Field label="Peso">{box.weight != null ? `${box.weight} kg` : "—"}</Field>
        <Field label="Tratamiento">{box.treatment ? "Sí" : "No"}</Field>
        <Field label="Ficha PDF">
          {box.pdf_link ? (
            <a href={`/api/boxes/${box.id}/pdf`} target="_blank" rel="noopener" className="text-primary underline">
              Ver PDF
            </a>
          ) : (
            <span className="font-normal text-ink-muted">Sin PDF</span>
          )}
        </Field>
      </dl>

      <Section title="Tintas">
        {inks.length === 0 ? (
          <p className="text-[13px]">Sin tintas (lisa)</p>
        ) : (
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[13px]">
            {inks.map((ink) => (
              <li key={ink} className="flex items-center gap-1.5">
                <span
                  className="inline-block h-3.5 w-3.5 rounded-full border border-black/15"
                  style={{ background: inkColor(ink) }}
                  aria-hidden="true"
                />
                {ink}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Se puede correr en">
        {compat === null ? (
          <p className="text-[13px] text-ink-muted">No se pudo revisar.</p>
        ) : compat.valid_sheets.length === 0 ? (
          <p className="rounded-md bg-danger-soft px-2.5 py-1.5 text-[13px] font-semibold text-danger">
            Ningún rollo activo sirve para esta caja: sus órdenes no podrán programarse.
          </p>
        ) : (
          <ul className="flex flex-wrap gap-1.5">
            {compat.valid_sheets.map((s) => (
              <li key={s.id} className="rounded-sm bg-success-soft px-2 py-0.5 text-xs font-semibold text-success">
                ✓ Rollo {s.roll_width} cm · ECT {s.ect.join("/")}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Últimas órdenes">
        {orders === null ? (
          <p className="text-[13px] text-ink-muted">No se pudieron leer.</p>
        ) : orders.length === 0 ? (
          <p className="text-[13px] text-ink-muted">Nunca se ha pedido.</p>
        ) : (
          <ul>
            {orders.map((o) => (
              <li key={o.arapack_lot} className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-line py-[7px] text-[13px]">
                <span className="text-ink-muted">
                  {o.receipt_date ? formatDateToLocal(o.receipt_date) : "—"}
                  {o.status === "CANCELADO" && ` · ${STATUS_LABEL[o.status]}`}
                </span>
                <Link href={`/dashboard/ordenes/${encodeURIComponent(o.arapack_lot)}`} className="font-mono text-primary underline">
                  {o.arapack_lot}
                </Link>
                <span className="text-right font-semibold">{formatNumber(o.quantity)} pzas</span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {canEdit && (
        <footer className="flex flex-wrap items-center gap-2 pt-1">
          {box.status !== "OBSOLETE" && (
            <Link href={`/dashboard/ordenes/crear-orden?caja=${href}`} className={buttonClasses("primary")}>
              Nueva orden con esta caja
            </Link>
          )}
          <Link href={`/dashboard/cajas/${href}/editar-caja`} className={buttonClasses("secondary")}>
            Editar
          </Link>
          <BoxStatusMenu id={box.id} symbol={box.symbol} status={box.status} />
        </footer>
      )}
    </article>
  );
}
