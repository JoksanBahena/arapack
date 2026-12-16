"use client";

import type { ProductionRun } from "@/app/lib/definitions";
import { formatNumber, formatTime, formatWeekday } from "@/app/lib/utils";
import {
  ArrowDownIcon,
  ArrowPathIcon,
  ArrowUpIcon,
  ArrowUturnLeftIcon,
  CheckCircleIcon,
  PencilSquareIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import clsx from "clsx";
import { type RunGroup, type RunState, STATE_CLASSES, STATE_LABEL, timeProgress } from "./run-state";

const smallButton =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-60";

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div>
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className={clsx("mt-0.5 font-semibold text-ink", className)}>{children}</dd>
    </div>
  );
}

/** Lo que realmente salió de un segmento producido, contra lo planeado. */
function ActualProduction({ segment }: { segment: ProductionRun }) {
  const { actual_start, actual_end, actual_meters, production_notes } = segment;
  return (
    <div className="mt-4 rounded-md bg-success-soft px-3 py-2.5 text-[13px]">
      <p className="font-bold text-success">
        Producción real
        {segment.segment_count > 1 && ` · parte ${segment.segment_index}/${segment.segment_count}`}
      </p>
      <ul className="mt-1 space-y-1">
        {segment.processed_boxes.map((box) => {
          const good = box.good_quantity ?? box.quantity;
          const diff = good - box.quantity;
          return (
            <li key={box.arapack_lot} className="flex flex-wrap justify-between gap-x-3">
              <span className="font-semibold">{box.symbol}</span>
              <span>
                <span className="font-mono">{formatNumber(good)}</span> buenas
                {diff !== 0 && (
                  <span className={clsx("font-semibold", diff < 0 && "text-warning")}>
                    {" "}
                    ({diff > 0 ? "+" : "−"}
                    {formatNumber(Math.abs(diff))} vs. plan)
                  </span>
                )}
                {" · "}
                {box.scrap_quantity === null ? "merma sin capturar" : `${formatNumber(box.scrap_quantity)} de merma`}
              </span>
            </li>
          );
        })}
      </ul>
      {(actual_meters !== null || actual_start || actual_end) && (
        <p className="mt-1 text-ink-muted">
          {[
            actual_meters !== null && `${formatNumber(actual_meters)} m corridos`,
            actual_start && `inició ${formatTime(actual_start)}`,
            actual_end && `terminó ${formatTime(actual_end)}`,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}
      {production_notes && <p className="mt-1 whitespace-pre-line break-words">{production_notes}</p>}
    </div>
  );
}

// Corrugadora · detalle de la corrida elegida. En pantallas grandes va a un lado de la tabla;
// en celular sube como panel desde abajo (lo controla ProgramBoard con `open`).
export default function RunDetail({
  group,
  segment,
  number,
  states,
  now,
  canEdit,
  busy,
  canMoveUp,
  canMoveDown,
  onMove,
  onReport,
  onUndoProduced,
  onDelete,
  onClose,
}: {
  group: RunGroup;
  segment: ProductionRun;
  number: number;
  states: Map<string, RunState>;
  now: number | null;
  canEdit: boolean;
  busy: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMove: (delta: -1 | 1) => void;
  onReport: (segment: ProductionRun) => void;
  onUndoProduced: (segment: ProductionRun) => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const state = states.get(segment.id) ?? "scheduled";
  const { sheet } = segment;
  const first = group.segments[0];
  const last = group.segments[group.segments.length - 1];
  const meters = group.segments.reduce((sum, s) => sum + s.linear_meters, 0);
  const quantities = new Map<string, number>();
  const surplus = new Map<string, number>();
  for (const seg of group.segments) {
    for (const box of seg.processed_boxes) {
      quantities.set(box.arapack_lot, (quantities.get(box.arapack_lot) ?? 0) + box.quantity);
      surplus.set(box.arapack_lot, (surplus.get(box.arapack_lot) ?? 0) + box.surplus);
    }
  }
  const progress = state === "running" ? timeProgress(segment, now) : 0;

  return (
    <section aria-label={`Detalle de la corrida ${number}`} className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-accent-ink">
            {formatWeekday(segment.scheduled_date)} · {formatTime(segment.start_time)} –{" "}
            {formatTime(segment.end_time)}
          </p>
          <h2 className="mt-1 font-display text-[22px] font-bold text-primary">Corrida {number}</h2>
        </div>
        <button
          onClick={onClose}
          className="rounded-md p-1.5 text-ink-muted hover:bg-surface-sunken lg:hidden"
          aria-label="Cerrar detalle"
        >
          <XMarkIcon className="h-6 w-6" />
        </button>
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        <span className={clsx("inline-flex h-6 items-center rounded-sm px-2 text-xs font-bold", STATE_CLASSES[state])}>
          {STATE_LABEL[state]}
        </span>
        {segment.authorized_refile && state !== "refile" && (
          <span className={clsx("inline-flex h-6 items-center rounded-sm px-2 text-xs font-bold", STATE_CLASSES.refile)}>
            Refile por autorizar
          </span>
        )}
        {segment.treatment && (
          <span className="inline-flex h-6 items-center rounded-sm bg-accent-soft px-2 text-xs font-bold text-accent-ink">
            Antihumedad
          </span>
        )}
      </div>

      {state === "running" && (
        <div className="mt-3">
          <div className="flex justify-between text-xs text-ink-muted">
            <span>Avance por horario</span>
            <span>{Math.round(progress * 100)} %</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-sunken">
            <div className="h-full bg-accent" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
        </div>
      )}
      {state === "overdue" && (
        <p className="mt-3 text-sm font-semibold text-warning">
          Su horario ya pasó y no está marcada como producida.
        </p>
      )}
      {first.roll_change && (
        <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-accent-ink">
          <ArrowPathIcon className="h-4 w-4" />
          Cambio de rollo antes de iniciar
        </p>
      )}
      {group.segments.length > 1 && (
        <p className="mt-3 text-sm text-ink-muted">
          Se parte en {group.segments.length} días: de {formatWeekday(first.scheduled_date)}{" "}
          {formatTime(first.start_time)} a {formatWeekday(last.scheduled_date)} {formatTime(last.end_time)}.
        </p>
      )}

      <dl className="my-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-2">
        <Field label="ECT">{sheet.ect.join(" / ")}</Field>
        <Field label="Rollo">{sheet.roll_width} cm</Field>
        <Field label="Papeles" className="font-mono text-[13px]">
          {sheet.p1} / {sheet.p2} / {sheet.p3}
        </Field>
        <Field label="Velocidad">{formatNumber(segment.speed)} m/min</Field>
        <Field label="Metros">{formatNumber(meters)} m</Field>
        <Field label="Refile" className={segment.authorized_refile ? "text-warning" : undefined}>
          {segment.refile} cm
        </Field>
      </dl>

      <table className="w-full text-[13px]">
        <thead className="text-left text-[11px] uppercase tracking-[0.08em] text-ink-muted">
          <tr>
            <th className="pb-1 font-bold">Caja</th>
            <th className="pb-1 text-right font-bold">Salidas</th>
            <th className="pb-1 text-right font-bold">Piezas</th>
            <th className="pb-1 text-right font-bold">Quedan</th>
          </tr>
        </thead>
        <tbody>
          {first.processed_boxes.map((box) => (
            <tr key={box.arapack_lot} className="border-t border-line align-top">
              <td className="py-1.5">
                <span className="font-semibold">{box.symbol}</span>
                {box.hierarchy === "complement" && (
                  <span className="ml-1.5 text-[11px] text-ink-muted">complemento</span>
                )}
                <span className="block font-mono text-xs text-ink-muted">
                  {box.arapack_lot} · parte {box.part}
                </span>
              </td>
              <td className="py-1.5 text-right font-mono">{box.output}</td>
              <td className="py-1.5 text-right font-mono">
                {formatNumber(quantities.get(box.arapack_lot) ?? 0)}
                {(surplus.get(box.arapack_lot) ?? 0) > 0 && (
                  <span
                    className="block font-sans text-[11px] font-semibold text-warning"
                    title="La corrida se alarga para terminar el otro pedido y de esta caja salen piezas de más"
                  >
                    +{formatNumber(surplus.get(box.arapack_lot) ?? 0)} de más
                  </span>
                )}
              </td>
              <td className="py-1.5 text-right font-mono">
                {formatNumber(
                  last.processed_boxes.find((b) => b.arapack_lot === box.arapack_lot)?.remaining ?? 0
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {group.segments
        .filter((seg) => seg.status === "PRODUCIDA")
        .map((seg) => (
          <ActualProduction key={seg.id} segment={seg} />
        ))}

      {canEdit && (
        <div className="mt-4 flex flex-col gap-2 print:hidden">
          {group.segments.map((seg) => {
            const part = group.segments.length > 1 ? ` (parte ${seg.segment_index}/${seg.segment_count})` : "";
            const outlined =
              "flex-1 border border-border-strong bg-surface-raised text-ink hover:bg-surface-sunken";
            return seg.status === "PRODUCIDA" ? (
              <div key={seg.id} className="flex flex-wrap gap-2">
                <button disabled={busy} onClick={() => onReport(seg)} className={clsx(smallButton, outlined)}>
                  <PencilSquareIcon className="h-4 w-4" />
                  Corregir{part}
                </button>
                <button disabled={busy} onClick={() => onUndoProduced(seg)} className={clsx(smallButton, outlined)}>
                  <ArrowUturnLeftIcon className="h-4 w-4" />
                  Deshacer{part}
                </button>
              </div>
            ) : (
              <button
                key={seg.id}
                disabled={busy}
                onClick={() => onReport(seg)}
                className={clsx(smallButton, "h-12 bg-primary text-primary-foreground hover:bg-primary-hover lg:h-10")}
              >
                <CheckCircleIcon className="h-5 w-5" />
                Registrar producción{part}
              </button>
            );
          })}
          {!group.locked && (
            <div className="flex flex-wrap gap-2">
              <button
                disabled={busy || !canMoveUp}
                onClick={() => onMove(-1)}
                className={clsx(smallButton, "flex-1 border border-border-strong bg-surface-raised text-ink hover:bg-surface-sunken")}
              >
                <ArrowUpIcon className="h-4 w-4" />
                Antes
              </button>
              <button
                disabled={busy || !canMoveDown}
                onClick={() => onMove(1)}
                className={clsx(smallButton, "flex-1 border border-border-strong bg-surface-raised text-ink hover:bg-surface-sunken")}
              >
                <ArrowDownIcon className="h-4 w-4" />
                Después
              </button>
              <button
                disabled={busy}
                onClick={onDelete}
                className={clsx(smallButton, "text-danger hover:bg-danger-soft")}
              >
                <TrashIcon className="h-4 w-4" />
                Quitar
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
