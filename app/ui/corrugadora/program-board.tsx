"use client";

import { deleteProgramRun, reorderProgram, setRunStatus } from "@/app/lib/actions";
import { showConfirmDialog, Toast } from "@/app/lib/alerts";
import type { ProductionRun, Program } from "@/app/lib/definitions";
import { formatNumber, formatTime, formatWeekday } from "@/app/lib/utils";
import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Bars3Icon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { useEffect, useMemo, useOptimistic, useState, useTransition } from "react";
import Modal from "../modal";
import PrintSheet from "./print-sheet";
import ProductionForm from "./production-form";
import ProgramNotices from "./program-notices";
import RunDetail from "./run-detail";
import {
  dayOf,
  groupRuns,
  type RunGroup,
  type RunState,
  segmentStates,
  STATE_CLASSES,
  STATE_LABEL,
} from "./run-state";

type Row = { group: RunGroup; segment: ProductionRun; state: RunState };

const WEEK = "week";
const COLS = "md:grid md:grid-cols-[48px_112px_52px_68px_84px_68px_minmax(0,1fr)] md:gap-2";

/** Hora actual, que se actualiza cada minuto. Empieza en null para que el HTML del servidor
 *  y el primer render del navegador coincidan; el horario se compara ya montado (useEffect). */
function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

const shortWeekday = (day: string) =>
  new Intl.DateTimeFormat("es-MX", { weekday: "short" }).format(new Date(`${day}T12:00:00`)).replace(".", "");

function dayInfo(rows: Row[]) {
  if (rows.length === 0) return "Sin corridas";
  const runs = new Set(rows.map((r) => r.group.key)).size;
  const meters = rows.reduce((sum, r) => sum + r.segment.linear_meters, 0);
  return `${runs} ${runs === 1 ? "corrida" : "corridas"} · ${formatNumber(meters)} m · ${formatTime(
    rows[0].segment.start_time
  )} – ${formatTime(rows[rows.length - 1].segment.end_time)}`;
}

export default function ProgramBoard({
  program,
  canEdit,
  today,
}: {
  program: Program;
  canEdit: boolean;
  /** Día local de hoy (AAAA-MM-DD), calculado en el servidor. */
  today: string;
}) {
  // Los datos "reales" vienen del servidor (props). Mientras se guarda un cambio,
  // useOptimistic muestra el nuevo orden; al terminar la acción, React vuelve
  // a usar los datos del servidor automáticamente (o el orden anterior si falló).
  const serverGroups = useMemo(() => groupRuns(program.production_runs), [program.production_runs]);
  const [groups, setOptimisticGroups] = useOptimistic(serverGroups);
  const [pending, startTransition] = useTransition();
  const now = useNow();

  const days = useMemo(
    () => [...new Set(program.production_runs.map(dayOf))].sort(),
    [program.production_runs]
  );
  // Abre en hoy; si hoy no hay corridas, en el siguiente día con algo pendiente; si no, la semana.
  const [view, setView] = useState(() => {
    if (days.includes(today)) return today;
    const upcoming = days.find(
      (d) => d > today && program.production_runs.some((r) => dayOf(r) === d && r.status !== "PRODUCIDA")
    );
    return upcoming ?? WEEK;
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  // Segmento cuya producción se está capturando (null = modal cerrado).
  const [reporting, setReporting] = useState<ProductionRun | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Cierra el panel de celular con Escape.
  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      // Con el modal de captura abierto, Escape solo cierra el modal.
      if (e.key === "Escape" && !reporting) setSheetOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheetOpen, reporting]);

  if (!program.id) return null;

  const states = segmentStates(program.production_runs, now, today);
  const numbers = new Map(groups.map((g, i) => [g.key, i + 1]));
  const numberOf = (key: string) => numbers.get(key) ?? 0;
  const locked = groups.filter((g) => g.locked);
  const movable = groups.filter((g) => !g.locked);

  const rowsOf = (day: string): Row[] =>
    groups.flatMap((group) =>
      group.segments
        .filter((s) => dayOf(s) === day)
        .map((segment) => ({ group, segment, state: states.get(segment.id) ?? "scheduled" }))
    );
  // Si el día elegido ya no tiene corridas (p. ej. se quitó la última), se muestra la semana.
  const activeView = view === WEEK || days.includes(view) ? view : WEEK;
  const sections = (activeView === WEEK ? days : [activeView]).map((day) => ({ day, rows: rowsOf(day) }));
  const visible = sections.flatMap((s) => s.rows);

  // Corrida elegida: la que tocó el usuario o, por defecto, la que corre ahora / la siguiente pendiente.
  const selected =
    visible.find((r) => r.segment.id === selectedId) ??
    visible.find((r) => r.state === "running") ??
    visible.find((r) => r.state !== "produced") ??
    visible[0];

  const choose = (segment: ProductionRun) => {
    setSelectedId(segment.id);
    setSheetOpen(true);
  };
  const changeView = (next: string) => {
    setView(next);
    setSelectedId(null);
  };

  const reorder = (reordered: RunGroup[]) =>
    startTransition(async () => {
      setOptimisticGroups([...locked, ...reordered]);
      const result = await reorderProgram(program.id!, reordered.map((g) => g.key));
      if (!result.ok) Toast.fire({ icon: "error", title: result.error });
    });

  // Las filas se arrastran por segmento (una corrida partida en 2 días aparece 2 veces),
  // pero lo que se mueve es la corrida completa.
  const groupOfSegment = (id: string) => groups.find((g) => g.segments.some((s) => s.id === id))?.key;
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over) return;
    const from = movable.findIndex((g) => g.key === groupOfSegment(String(active.id)));
    const to = movable.findIndex((g) => g.key === groupOfSegment(String(over.id)));
    if (from < 0 || to < 0 || from === to) return;
    reorder(arrayMove(movable, from, to));
  };
  const move = (key: string, delta: -1 | 1) => {
    const from = movable.findIndex((g) => g.key === key);
    const to = from + delta;
    if (from < 0 || to < 0 || to >= movable.length) return;
    reorder(arrayMove(movable, from, to));
  };

  const onDelete = (key: string) =>
    showConfirmDialog(
      "¿Quitar esta corrida del programa?",
      "Las piezas quedarán pendientes y se recalculan los horarios de las demás corridas.",
      "Quitar",
      "Cancelar",
      () =>
        startTransition(async () => {
          const result = await deleteProgramRun(program.id!, key);
          if (result.ok) {
            setSelectedId(null);
            setSheetOpen(false);
          }
          Toast.fire(
            result.ok
              ? { icon: "success", title: "Corrida quitada" }
              : { icon: "error", title: result.error }
          );
        })
    );

  const onUndoProduced = (segment: ProductionRun) =>
    showConfirmDialog(
      "¿Deshacer la producción de esta corrida?",
      "Se borra lo capturado y sus piezas se restan del pedido.",
      "Deshacer",
      "Cancelar",
      () =>
        startTransition(async () => {
          const result = await setRunStatus(segment.id, "PROGRAMADA");
          Toast.fire(
            result.ok
              ? { icon: "success", title: "Se deshizo" }
              : { icon: "error", title: result.error }
          );
        })
    );

  const notices = (
    <ProgramNotices
      program={program}
      groups={groups}
      numberOf={numberOf}
      canEdit={canEdit}
      onSelectRun={(group) => {
        changeView(dayOf(group.segments[0]));
        choose(group.segments[0]);
      }}
    />
  );

  if (groups.length === 0) return notices;

  const movableIndex = selected ? movable.findIndex((g) => g.key === selected.group.key) : -1;

  return (
    <>
      <nav
        aria-label="Elegir día"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 print:hidden"
      >
        {days.map((day) => {
          const rows = rowsOf(day);
          const done = rows.every((r) => r.state === "produced");
          const isToday = day === today;
          return (
            <DayTab
              key={day}
              active={activeView === day}
              highlight={isToday}
              label={isToday ? "Hoy" : shortWeekday(day)}
              sub={`${done ? "✓ " : ""}${isToday ? shortWeekday(day) : Number(day.slice(8))} · ${
                new Set(rows.map((r) => r.group.key)).size
              }`}
              onClick={() => changeView(day)}
            />
          );
        })}
        <DayTab
          active={activeView === WEEK}
          label="Semana"
          sub={`${groups.length} corridas`}
          onClick={() => changeView(WEEK)}
          className="sm:ml-2"
        />
      </nav>

      <div
        className={clsx(
          "grid grid-cols-1 items-start gap-4 lg:grid-cols-5 print:hidden",
          pending && "opacity-80"
        )}
      >
        <section className="overflow-hidden rounded-lg border border-line bg-surface-raised lg:col-span-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-4 py-3.5">
            <h2 className="font-display text-base font-bold text-primary first-letter:uppercase">
              {activeView === WEEK
                ? "Toda la semana"
                : activeView === today
                  ? `Hoy · ${formatWeekday(activeView)}`
                  : formatWeekday(activeView)}
            </h2>
            <span className="text-[13px] text-ink-muted">
              {activeView === WEEK
                ? `${groups.filter((g) => g.produced).length} producidas · ${
                    groups.filter((g) => !g.produced).length
                  } por correr`
                : dayInfo(visible)}
            </span>
          </div>

          <div
            className={clsx(
              "hidden border-y border-line bg-surface-sunken py-2 pl-8 pr-4 text-[11px] font-bold uppercase tracking-[0.06em] text-ink-muted",
              COLS
            )}
          >
            <span>#</span>
            <span>Horario</span>
            <span className="text-right">ECT</span>
            <span className="text-right">Rollo</span>
            <span className="text-right">Metros</span>
            <span className="text-right">Refile</span>
            <span>Estado</span>
          </div>

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext
              items={visible.filter((r) => !r.group.locked).map((r) => r.segment.id)}
              strategy={verticalListSortingStrategy}
            >
              {sections.map(({ day, rows }) => (
                <div key={day}>
                  {activeView === WEEK && (
                    <div className="flex flex-wrap items-baseline gap-x-2.5 border-b border-line bg-surface px-4 py-2">
                      <span className="text-[13px] font-bold text-primary first-letter:uppercase">
                        {day === today ? "Hoy · " : ""}
                        {formatWeekday(day)}
                      </span>
                      <span className="text-xs text-ink-muted">{dayInfo(rows)}</span>
                    </div>
                  )}
                  {rows.map((row) => (
                    <RunRow
                      key={row.segment.id}
                      row={row}
                      number={numberOf(row.group.key)}
                      selected={selected?.segment.id === row.segment.id}
                      draggable={canEdit && !row.group.locked}
                      onSelect={() => choose(row.segment)}
                    />
                  ))}
                </div>
              ))}
            </SortableContext>
          </DndContext>
          {canEdit && movable.length > 1 && (
            <p className="px-4 py-2.5 text-xs text-ink-muted">
              <span className="hidden md:inline">Arrastra una fila o usa </span>
              <span className="md:hidden">Usa </span>
              “Antes / Después” en el detalle para cambiar el orden; los horarios se recalculan.
            </p>
          )}
        </section>

        <div className="flex flex-col gap-4 lg:sticky lg:top-0 lg:col-span-2 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
          {selected && (
            <>
              {sheetOpen && (
                <div
                  className="fixed inset-0 z-40 bg-ink/40 lg:hidden"
                  onClick={() => setSheetOpen(false)}
                  aria-hidden="true"
                />
              )}
              <div
                className={clsx(
                  // Celular/tableta: panel fijo abajo. Pantalla grande: tarjeta a un lado de la tabla.
                  "fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-surface-raised shadow-lg",
                  "lg:static lg:z-auto lg:max-h-none lg:overflow-visible lg:rounded-lg lg:border lg:border-line lg:shadow-none",
                  sheetOpen ? "block" : "hidden lg:block"
                )}
                role={sheetOpen ? "dialog" : undefined}
                aria-modal={sheetOpen ? true : undefined}
              >
                <div
                  className="mx-auto mt-2 h-1 w-10 rounded-full bg-border-strong/50 lg:hidden"
                  aria-hidden="true"
                />
                <RunDetail
                  group={selected.group}
                  segment={selected.segment}
                  number={numberOf(selected.group.key)}
                  states={states}
                  now={now}
                  canEdit={canEdit}
                  busy={pending}
                  canMoveUp={movableIndex > 0}
                  canMoveDown={movableIndex >= 0 && movableIndex < movable.length - 1}
                  onMove={(delta) => move(selected.group.key, delta)}
                  onReport={setReporting}
                  onUndoProduced={onUndoProduced}
                  onDelete={() => onDelete(selected.group.key)}
                  onClose={() => setSheetOpen(false)}
                />
              </div>
            </>
          )}
          <div className="order-first lg:order-none">{notices}</div>
        </div>
      </div>

      <Modal
        open={reporting !== null}
        onClose={() => setReporting(null)}
        title={reporting?.status === "PRODUCIDA" ? "Corregir producción" : "Registrar producción"}
        description={
          reporting
            ? `Corrida ${numberOf(reporting.run_key)}${
                reporting.segment_count > 1
                  ? ` · parte ${reporting.segment_index}/${reporting.segment_count}`
                  : ""
              } · al pedido se le suman solo las piezas buenas.`
            : undefined
        }
      >
        {reporting && (
          <ProductionForm key={reporting.id} segment={reporting} onDone={() => setReporting(null)} />
        )}
      </Modal>

      <PrintSheet groups={groups} days={days} numberOf={numberOf} />
    </>
  );
}

function DayTab({
  active,
  highlight = false,
  label,
  sub,
  onClick,
  className,
}: {
  active: boolean;
  highlight?: boolean;
  label: string;
  sub: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={clsx(
        "flex h-12 min-w-16 flex-none flex-col items-center justify-center rounded-lg border px-2.5 text-[13px] font-semibold transition-colors first-letter:uppercase focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : highlight
            ? "border-primary bg-surface-raised text-primary hover:bg-primary-soft"
            : "border-line bg-surface-raised text-ink hover:border-border-strong",
        className
      )}
    >
      <span className="capitalize">{label}</span>
      <span className={clsx("text-[11px] font-medium", active ? "text-kraft-200" : "text-ink-muted")}>{sub}</span>
    </button>
  );
}

function RunRow({
  row,
  number,
  selected,
  draggable,
  onSelect,
}: {
  row: Row;
  number: number;
  selected: boolean;
  draggable: boolean;
  onSelect: () => void;
}) {
  const { segment, state } = row;
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: segment.id,
    disabled: !draggable,
  });
  const { sheet } = segment;

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={clsx(isDragging && "relative z-10 shadow-md")}
    >
      {segment.roll_change && segment.segment_index === 1 && (
        <p className="flex items-center gap-2 border-b border-line bg-accent-soft/50 py-1 pl-4 pr-4 text-[11px] font-bold text-accent-ink md:pl-[88px]">
          <span className="h-0.5 w-4 flex-none bg-kraft-400" aria-hidden="true" />
          Cambio de rollo → {sheet.roll_width} cm · ECT {sheet.ect.join("/")} · papeles {sheet.p1}/{sheet.p2}/
          {sheet.p3}
        </p>
      )}
      <div
        className={clsx(
          "flex border-b border-line",
          selected
            ? "bg-primary-soft shadow-[inset_3px_0_0_rgb(var(--primary))]"
            : "bg-surface-raised hover:bg-surface"
        )}
      >
        <div className="hidden w-8 flex-none items-center justify-center md:flex">
          {draggable && (
            <button
              {...attributes}
              {...listeners}
              className="cursor-grab rounded-sm p-1 text-ink-muted hover:bg-surface-sunken hover:text-ink active:cursor-grabbing"
              aria-label={`Arrastrar la corrida ${number} para cambiar el orden`}
            >
              <Bars3Icon className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          onClick={onSelect}
          aria-pressed={selected}
          className={clsx(
            "flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-0.5 px-4 py-2.5 text-left text-[13px] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus md:pl-0",
            COLS,
            state === "produced" && !selected ? "text-ink-muted" : "text-ink"
          )}
        >
          <span className="font-display font-bold text-primary">C{number}</span>
          <span className="font-mono text-xs">
            {formatTime(segment.start_time)} – {formatTime(segment.end_time)}
            {segment.segment_count > 1 && (
              <span className="ml-1 font-sans text-[11px] text-ink-muted">
                ({segment.segment_index}/{segment.segment_count})
              </span>
            )}
          </span>
          <span className="order-last w-full text-xs text-ink-muted md:hidden">
            ECT {sheet.ect.join("/")} · {sheet.roll_width} cm · {formatNumber(segment.linear_meters)} m ·
            refile {segment.refile} cm
          </span>
          <span className="hidden text-right font-mono text-xs md:block">{sheet.ect.join("/")}</span>
          <span className="hidden text-right font-mono text-xs md:block">{sheet.roll_width} cm</span>
          <span className="hidden text-right font-mono text-xs md:block">
            {formatNumber(segment.linear_meters)} m
          </span>
          <span
            className={clsx(
              "hidden text-right font-mono text-xs md:block",
              segment.authorized_refile && "font-bold text-warning"
            )}
          >
            {segment.refile} cm
          </span>
          <span className="ml-auto md:ml-0">
            <span
              className={clsx(
                "inline-flex h-[22px] items-center whitespace-nowrap rounded-sm px-2 text-[11px] font-bold",
                STATE_CLASSES[state]
              )}
            >
              {STATE_LABEL[state]}
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}
