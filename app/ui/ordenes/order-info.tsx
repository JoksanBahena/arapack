"use client";
import { changeStatusPurchase } from "@/app/lib/actions";
import { confirmDialog, toast } from "@/app/lib/alerts";
import type { OrderRun, Purchase, PurchaseStatus } from "@/app/lib/definitions";
import { errorOf } from "@/app/lib/forms";
import {
  formatCurrency,
  formatDateToLocal,
  formatNumber,
  formatTime,
  formatWeekday,
} from "@/app/lib/utils";
import { Badge } from "@/app/ui/badge";
import { buttonClasses } from "@/app/ui/button";
import Modal from "@/app/ui/modal";
import {
  CalendarDaysIcon,
  CheckIcon,
  EllipsisHorizontalIcon,
  TruckIcon,
} from "@heroicons/react/24/outline";
import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import DeliveryForm from "./delivery-form";
import { daysUntil, DUE_TEXT, dueInfo, isClosed, pct, shippedQuantities, STATUS_LABEL, STATUS_TONE } from "./order-status";
import ShippingRow from "./shipping-row";
import UpdateDeliveryInfoForm from "./update-delivery-info-form";

type StepState = "done" | "current" | "pending";

function Card({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={clsx("rounded-lg border border-line bg-surface-raised px-5 py-[18px]", className)}>
      <h2 className="mb-3 font-display text-base font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Facts({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-5 gap-y-3.5">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-xs text-ink-muted">{label}</dt>
          <dd className="mt-0.5 text-sm font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Stat({ label, value, extra, tone }: { label: string; value: string; extra?: string; tone?: "danger" | "warning" }) {
  return (
    <div className={clsx("px-[18px] py-3.5", tone === "danger" ? "bg-danger-soft" : tone === "warning" ? "bg-warning-soft" : "bg-surface-raised")}>
      <p
        className={clsx(
          "text-[11px] font-bold uppercase tracking-[0.08em]",
          tone === "danger" ? "text-danger" : tone === "warning" ? "text-warning" : "text-ink-muted"
        )}
      >
        {label}
      </p>
      <p className={clsx("mt-0.5 font-display text-[22px] font-semibold", tone === "danger" && "text-danger", tone === "warning" && "text-warning")}>
        {value}
        {extra && <span className="ml-1.5 font-sans text-[13px] font-normal text-ink-muted">{extra}</span>}
      </p>
    </div>
  );
}

/** Recorrido de la orden: Recibida → Programada → Producción → Entregada. */
function Progress({ steps, cancelled }: { steps: { label: string; sub: string; state: StepState }[]; cancelled: boolean }) {
  const reached = steps.reduce((last, s, i) => (s.state !== "pending" ? i : last), 0);
  return (
    <section className="rounded-lg border border-line bg-surface-raised px-4 py-5 sm:px-6" aria-label="Avance de la orden">
      <ol className="relative grid grid-cols-4">
        <span className="absolute left-[12.5%] right-[12.5%] top-[13px] h-0.5 bg-line" aria-hidden="true" />
        <span
          className={clsx("absolute left-[12.5%] top-[13px] h-0.5", cancelled ? "bg-border-strong" : "bg-success")}
          style={{ width: `${(reached / (steps.length - 1)) * 75}%` }}
          aria-hidden="true"
        />
        {steps.map((step, i) => (
          <li key={step.label} className="relative flex flex-col items-center gap-1.5 text-center text-xs font-semibold">
            <span
              className={clsx(
                "flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-bold",
                cancelled
                  ? "bg-surface-sunken text-ink-muted"
                  : step.state === "done"
                    ? "bg-success text-white"
                    : step.state === "current"
                      ? "bg-accent text-accent-foreground"
                      : "border-2 border-border-strong/50 bg-surface-raised text-ink-muted"
              )}
            >
              {step.state === "done" ? <CheckIcon className="h-4 w-4" aria-hidden="true" /> : i + 1}
            </span>
            <span className={step.state === "pending" ? "text-ink-muted" : "text-ink"}>
              {step.label}
              <span className="sr-only">
                {step.state === "done" ? " (listo)" : step.state === "current" ? " (en curso)" : " (pendiente)"}
              </span>
            </span>
            <span className="font-normal text-ink-muted">{step.sub}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

// Órdenes · detalle (propuesta A): avance al frente, acciones arriba y la información
// agrupada en tarjetas. `today` (AAAA-MM-DD) viene del servidor para calcular retrasos.
export default function OrderInfo({
  data,
  runs,
  today,
  canEdit,
}: {
  data: Purchase;
  runs: OrderRun[];
  today: string;
  canEdit: boolean;
}) {
  const router = useRouter();
  const [dialog, setDialog] = useState<"shipping" | "delivery" | null>(null);
  const closed = isClosed(data);
  const cancelled = data.status === "CANCELADO";
  const due = dueInfo(data, today);
  const late = (daysUntil(data.estimated_delivery_date, today) ?? 0) < 0 && !closed;
  const { sent, delivered } = shippedQuantities(data);

  const weeks = [...new Set(runs.map((r) => r.week))];
  const steps: { label: string; sub: string; state: StepState }[] = [
    { label: "Recibida", sub: formatDateToLocal(data.receipt_date), state: "done" },
    {
      label: "Programada",
      sub: weeks.length ? `Sem ${weeks.join(" y ")}` : data.production_status === "PENDIENTE" ? "Sin programar" : "—",
      state: runs.length > 0 || data.production_status !== "PENDIENTE" ? "done" : "pending",
    },
    {
      label: "Producción",
      sub: `${formatNumber(data.produced_quantity)} de ${formatNumber(data.quantity)}`,
      state:
        data.production_status === "PRODUCIDO" ? "done" : data.produced_quantity > 0 ? "current" : "pending",
    },
    {
      label: "Entregada",
      sub: `${formatNumber(delivered)} de ${formatNumber(data.quantity)}`,
      state: data.status === "COMPLETADO" ? "done" : sent > 0 ? "current" : "pending",
    },
  ];

  const changeStatus = async (status: PurchaseStatus) => {
    const cancelling = status === "CANCELADO";
    const ok = await confirmDialog({
      title: cancelling ? "¿Cancelar esta orden?" : `¿Marcar la orden como “${STATUS_LABEL[status]}”?`,
      text: cancelling
        ? "Una orden cancelada no se puede reabrir. Si está en un programa, quedará marcado para regenerar."
        : `El estado cambiará a “${STATUS_LABEL[status]}”.`,
      confirm: cancelling ? "Cancelar orden" : "Confirmar",
      cancel: "Volver",
      danger: cancelling,
    });
    if (!ok) return;
    const response = await changeStatusPurchase(data.arapack_lot, status);
    if (response.status === 200) {
      router.refresh();
      toast.success(`Orden marcada como “${STATUS_LABEL[status]}”`);
    } else {
      toast.error(errorOf(response, "No se pudo cambiar el estado"));
    }
  };

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-[18px]">
      <header className="flex flex-wrap items-end gap-4">
        <div className="min-w-0">
          <p className="text-[13px] text-ink-muted">
            <Link href="/dashboard/ordenes" className="font-semibold text-primary hover:underline">
              Órdenes
            </Link>{" "}
            / {data.arapack_lot}
          </p>
          <h1 className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-mono text-2xl font-medium text-primary sm:text-[26px]">{data.arapack_lot}</span>
            <Badge tone={STATUS_TONE[data.status]}>{STATUS_LABEL[data.status]}</Badge>
            {due && due.tone !== "muted" && (
              <Badge tone={due.tone === "danger" ? "danger" : "warning"} dot={false}>
                {due.text}
              </Badge>
            )}
          </h1>
          <p className="mt-1 text-[15px]">
            <b>{data.client}</b> · {data.order_number} ·{" "}
            <Link
              href={`/dashboard/cajas/${encodeURIComponent(data.symbol)}`}
              className="font-semibold text-primary underline-offset-2 hover:underline"
            >
              {data.symbol}
            </Link>{" "}
            · {data.repetition_new}
          </p>
        </div>

        {canEdit && !closed && (
          <div className="flex w-full flex-wrap gap-2 sm:ml-auto sm:w-auto">
            <button onClick={() => setDialog("delivery")} className={buttonClasses("secondary")}>
              <CalendarDaysIcon className="h-5 w-5" />
              Cambiar fecha o cantidad
            </button>
            {data.missing_quantity > 0 && (
              <button onClick={() => setDialog("shipping")} className={buttonClasses("primary")}>
                <TruckIcon className="h-5 w-5" />
                Registrar envío
              </button>
            )}
            <details className="relative">
              <summary
                className={clsx(buttonClasses("ghost"), "list-none [&::-webkit-details-marker]:hidden")}
                aria-label="Más acciones"
              >
                <EllipsisHorizontalIcon className="h-6 w-6" />
              </summary>
              <div className="absolute right-0 z-20 mt-1 w-56 rounded-lg border border-line bg-surface-raised p-1 shadow-md">
                {data.status === "ABIERTO" ? (
                  <button
                    onClick={() => changeStatus("PARCIAL")}
                    className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-surface-sunken"
                  >
                    Marcar entrega parcial
                  </button>
                ) : (
                  <button
                    onClick={() => changeStatus("ABIERTO")}
                    className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-surface-sunken"
                  >
                    Marcar como abierta
                  </button>
                )}
                <button
                  onClick={() => changeStatus("CANCELADO")}
                  className="block w-full rounded-md px-3 py-2 text-left text-sm font-semibold text-danger hover:bg-danger-soft"
                >
                  Cancelar orden
                </button>
              </div>
            </details>
          </div>
        )}
      </header>

      {cancelled && (
        <p className="rounded-lg bg-surface-sunken px-4 py-3 text-sm font-semibold text-ink-muted">
          Esta orden está cancelada. Se conserva solo como referencia.
        </p>
      )}

      <Progress steps={steps} cancelled={cancelled} />

      <section className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-4">
        <Stat label="Cantidad" value={formatNumber(data.quantity)} extra="pzas" />
        <Stat label="Producido" value={formatNumber(data.produced_quantity)} extra={`${pct(data.produced_quantity, data.quantity)} %`} />
        <Stat
          label="Enviado"
          value={formatNumber(sent)}
          extra={delivered > 0 ? `${formatNumber(delivered)} recibidas` : undefined}
        />
        <Stat
          label="Entrega estimada"
          value={formatDateToLocal(data.estimated_delivery_date)}
          tone={late ? "danger" : due?.tone === "warning" ? "warning" : undefined}
        />
      </section>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-5">
        <div className="flex flex-col gap-4 lg:col-span-3">
          <Card title="En la corrugadora">
            {runs.length === 0 ? (
              <p className="text-sm text-ink-muted">
                {cancelled
                  ? "No se programó."
                  : data.production_status === "PRODUCIDO"
                    ? "Ya está producida."
                    : "Todavía no está en ningún programa."}{" "}
                {!closed && data.production_status !== "PRODUCIDO" && (
                  <Link href="/dashboard/corrugadora" className="font-semibold text-primary underline">
                    Ir al programa
                  </Link>
                )}
              </p>
            ) : (
              <ul>
                {runs.map((run) => (
                  <li key={`${run.year}-${run.week}-${run.run_number}-${run.segment_index}`}>
                    <Link
                      href={`/dashboard/corrugadora?year=${run.year}&week=${run.week}`}
                      className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line py-2.5 text-[13px] hover:bg-surface"
                    >
                      <span className="w-11 font-display font-bold text-primary">C{run.run_number}</span>
                      <span className="min-w-0 flex-1">
                        Sem {run.week} · <span className="capitalize">{formatWeekday(run.scheduled_date)}</span>{" "}
                        {formatTime(run.start_time)} · {formatNumber(run.good_quantity ?? run.quantity)} pzas
                        {run.good_quantity !== null && run.good_quantity !== run.quantity &&
                          ` buenas de ${formatNumber(run.quantity)}`}
                        {run.segment_count > 1 && ` (parte ${run.segment_index}/${run.segment_count})`}
                      </span>
                      <Badge tone={run.status === "PRODUCIDA" ? "success" : "primary"} dot={false}>
                        {run.status === "PRODUCIDA" ? "Producida" : "Programada"}
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Envíos">
            {!cancelled && (
              <p className="-mt-2 mb-2 text-[13px] text-ink-muted">
                {data.missing_quantity > 0
                  ? `Faltan ${formatNumber(data.missing_quantity)} pzas por enviar`
                  : "Ya se enviaron todas las piezas"}
              </p>
            )}
            {data.delivery_dates.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border-strong/60 px-4 py-4 text-center text-[13px] text-ink-muted">
                Todavía no hay envíos.{" "}
                {canEdit && !closed && (
                  <button onClick={() => setDialog("shipping")} className="font-semibold text-primary underline">
                    Registrar el primero
                  </button>
                )}
              </p>
            ) : (
              <ul>
                {data.delivery_dates.map((shipping, index) => (
                  <ShippingRow
                    key={index}
                    shipping={shipping}
                    index_list={index}
                    arapack_lot={data.arapack_lot}
                    canEdit={canEdit}
                  />
                ))}
              </ul>
            )}
          </Card>

          <Card title="Comentarios">
            <p className={clsx("whitespace-pre-line text-sm leading-[21px]", !data.comments && "text-ink-muted")}>
              {data.comments || "Sin comentarios."}
            </p>
          </Card>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card title="Especificaciones">
            <Facts
              items={[
                ["Tipo", data.type || "—"],
                ["Flauta", data.flute || "—"],
                ["Liner", data.liner || "—"],
                ["ECT", data.ect],
                ["Tintas", data.number_of_inks],
                ["Peso por pieza", `${formatNumber(data.weight, 3)} kg`],
              ]}
            />
          </Card>
          <Card title="Dinero y peso">
            <Facts
              items={[
                ["Precio unitario", formatCurrency(data.unit_cost)],
                ["Subtotal", formatCurrency(data.subtotal)],
                ["Total factura (con IVA)", formatCurrency(data.total_invoice)],
                ["Kilos totales", `${formatNumber(data.total_kilograms, 2)} kg`],
              ]}
            />
          </Card>
        </div>
      </div>

      <Modal
        open={dialog === "shipping"}
        onClose={() => setDialog(null)}
        title="Registrar envío"
        description={`${data.arapack_lot} · ${data.client}`}
      >
        {dialog === "shipping" && (
          <DeliveryForm
            missing_quantity={data.missing_quantity}
            arapack_lot={data.arapack_lot}
            onDone={() => setDialog(null)}
          />
        )}
      </Modal>
      <Modal
        open={dialog === "delivery"}
        onClose={() => setDialog(null)}
        title="Cambiar fecha o cantidad"
        description={`${data.arapack_lot} · ${data.client}`}
      >
        {dialog === "delivery" && (
          <UpdateDeliveryInfoForm
            arapack_lot={data.arapack_lot}
            data={{ estimated_delivery_date: data.estimated_delivery_date, quantity: data.quantity }}
            onDone={() => setDialog(null)}
          />
        )}
      </Modal>
    </div>
  );
}
