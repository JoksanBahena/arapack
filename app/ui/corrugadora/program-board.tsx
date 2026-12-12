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
import {
  ArrowPathIcon,
  Bars3Icon,
  CheckCircleIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import clsx from "clsx";
import { useMemo, useOptimistic, useTransition } from "react";

/** Una corrida lógica: puede tener varios segmentos si se parte en varios días. */
type RunGroup = { key: string; segments: ProductionRun[]; produced: boolean };

function groupRuns(runs: ProductionRun[]): RunGroup[] {
  const groups = new Map<string, ProductionRun[]>();
  for (const run of [...runs].sort((a, b) => a.sequence - b.sequence)) {
    groups.set(run.run_key, [...(groups.get(run.run_key) ?? []), run]);
  }
  return [...groups.entries()].map(([key, segments]) => ({
    key,
    segments,
    produced: segments.every((s) => s.status === "PRODUCIDA"),
  }));
}

export default function ProgramBoard({ program, canEdit }: { program: Program; canEdit: boolean }) {
  // Los datos "reales" vienen del servidor (props). Mientras se guarda un cambio,
  // useOptimistic muestra el nuevo orden; al terminar la acción, React vuelve
  // a usar los datos del servidor automáticamente (o el orden anterior si falló).
  const serverGroups = useMemo(() => groupRuns(program.production_runs), [program.production_runs]);
  const [groups, setOptimisticGroups] = useOptimistic(serverGroups);
  const [pending, startTransition] = useTransition();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  if (!program.id || groups.length === 0) return null;

  // Solo se reordenan las corridas que no tienen ningún segmento producido.
  const locked = groups.filter((g) => g.segments.some((s) => s.status === "PRODUCIDA"));
  const movable = groups.filter((g) => !locked.includes(g));

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = movable.findIndex((g) => g.key === active.id);
    const to = movable.findIndex((g) => g.key === over.id);
    const reordered = arrayMove(movable, from, to);
    startTransition(async () => {
      setOptimisticGroups([...locked, ...reordered]);
      const result = await reorderProgram(program.id!, reordered.map((g) => g.key));
      if (!result.ok) Toast.fire({ icon: "error", title: result.error });
    });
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
          Toast.fire(
            result.ok
              ? { icon: "success", title: "Corrida quitada" }
              : { icon: "error", title: result.error }
          );
        })
    );

  const onToggleProduced = (segment: ProductionRun) =>
    startTransition(async () => {
      const next = segment.status === "PRODUCIDA" ? "PROGRAMADA" : "PRODUCIDA";
      const result = await setRunStatus(segment._id, next);
      Toast.fire(
        result.ok
          ? {
              icon: "success",
              title: next === "PRODUCIDA" ? "Corrida marcada como producida" : "Se deshizo",
            }
          : { icon: "error", title: result.error }
      );
    });

  const cardProps = { canEdit, busy: pending, onDelete, onToggleProduced };

  return (
    <div className={clsx("space-y-3", pending && "opacity-70")}>
      {locked.map((group, i) => (
        <RunCard key={group.key} group={group} index={i + 1} draggable={false} {...cardProps} />
      ))}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={movable.map((g) => g.key)} strategy={verticalListSortingStrategy}>
          {movable.map((group, i) => (
            <RunCard
              key={group.key}
              group={group}
              index={locked.length + i + 1}
              draggable={canEdit}
              {...cardProps}
            />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
}

function RunCard({
  group,
  index,
  draggable,
  canEdit,
  busy,
  onDelete,
  onToggleProduced,
}: {
  group: RunGroup;
  index: number;
  draggable: boolean;
  canEdit: boolean;
  busy: boolean;
  onDelete: (key: string) => void;
  onToggleProduced: (segment: ProductionRun) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: group.key,
    disabled: !draggable,
  });
  const first = group.segments[0];
  const meters = group.segments.reduce((sum, s) => sum + s.linear_meters, 0);
  const quantities = new Map<string, number>();
  for (const seg of group.segments) {
    for (const box of seg.processed_boxes) {
      quantities.set(box.arapack_lot, (quantities.get(box.arapack_lot) ?? 0) + box.quantity);
    }
  }
  const lastSegment = group.segments[group.segments.length - 1];
  const anyProduced = group.segments.some((s) => s.status === "PRODUCIDA");

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={clsx("break-inside-avoid", isDragging && "relative z-10")}
    >
      {first.roll_change && (
        <div className="mb-2 flex items-center gap-2 pl-12 text-sm font-medium text-blue-700">
          <ArrowPathIcon className="h-4 w-4" />
          Cambio de rollo: {first.sheet.roll_width} cm · ECT {first.sheet.ect.join("/")} · papeles{" "}
          {first.sheet.p1}/{first.sheet.p2}/{first.sheet.p3}
        </div>
      )}
      <div
        className={clsx(
          "flex gap-3 rounded-xl border bg-white p-4 shadow-sm",
          group.produced ? "border-green-200 bg-green-50/40" : "border-gray-100",
          isDragging && "shadow-lg ring-2 ring-blue-300"
        )}
      >
        <div className="flex flex-col items-center gap-2">
          <span
            className={clsx(
              "flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-white",
              group.produced ? "bg-green-600" : "bg-blue-600"
            )}
          >
            {index}
          </span>
          {draggable && (
            <button
              {...attributes}
              {...listeners}
              className="cursor-grab rounded p-1 text-gray-400 hover:bg-gray-100 active:cursor-grabbing print:hidden"
              aria-label="Arrastrar para cambiar el orden"
            >
              <Bars3Icon className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-semibold capitalize">{formatWeekday(first.scheduled_date)}</p>
              <p className="text-sm text-gray-600">
                {formatTime(first.start_time)} – {formatTime(lastSegment.end_time)}
                {group.segments.length > 1 && (
                  <span className="ml-2 text-amber-700">
                    (continúa {formatWeekday(lastSegment.scheduled_date)})
                  </span>
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <Badge>Rollo {first.sheet.roll_width} cm</Badge>
              <Badge>{formatNumber(first.speed)} m/min</Badge>
              <Badge>{formatNumber(meters)} m</Badge>
              <Badge tone={first.authorized_refile ? "warn" : "ok"}>
                Refile {first.refile} cm
                {first.authorized_refile ? " · por autorizar" : ""}
              </Badge>
              {first.treatment && <Badge tone="info">Tratamiento antihumedad</Badge>}
            </div>
          </div>

          <table className="w-full text-sm">
            <thead className="text-left text-xs text-gray-500">
              <tr>
                <th className="font-normal">Caja</th>
                <th className="font-normal">Lote</th>
                <th className="text-right font-normal">Salidas</th>
                <th className="text-right font-normal">Piezas</th>
                <th className="text-right font-normal">Parte</th>
                <th className="text-right font-normal">Quedan</th>
              </tr>
            </thead>
            <tbody>
              {first.processed_boxes.map((box) => (
                <tr key={box.arapack_lot} className="border-t border-gray-100">
                  <td className="py-1">
                    <span className="font-medium">{box.symbol}</span>
                    {box.hierarchy === "complement" && (
                      <span className="ml-2 text-xs text-gray-500">complemento</span>
                    )}
                  </td>
                  <td>{box.arapack_lot}</td>
                  <td className="text-right">{box.output}</td>
                  <td className="text-right">{formatNumber(quantities.get(box.arapack_lot) ?? 0)}</td>
                  <td className="text-right">{box.part}</td>
                  <td className="text-right">
                    {formatNumber(
                      lastSegment.processed_boxes.find((b) => b.arapack_lot === box.arapack_lot)
                        ?.remaining ?? 0
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {canEdit && (
            <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3 print:hidden">
              {group.segments.map((segment) => (
                <button
                  key={segment._id}
                  disabled={busy}
                  onClick={() => onToggleProduced(segment)}
                  className={clsx(
                    "flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium disabled:opacity-60",
                    segment.status === "PRODUCIDA"
                      ? "bg-green-100 text-green-800 hover:bg-green-200"
                      : "border border-gray-300 hover:bg-gray-50"
                  )}
                >
                  <CheckCircleIcon className="h-4 w-4" />
                  {segment.status === "PRODUCIDA" ? "Producida" : "Marcar producida"}
                  {group.segments.length > 1 &&
                    ` (${segment.segment_index}/${segment.segment_count})`}
                </button>
              ))}
              {!anyProduced && (
                <button
                  disabled={busy}
                  onClick={() => onDelete(group.key)}
                  className="ml-auto flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                >
                  <TrashIcon className="h-4 w-4" />
                  Quitar
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "ok" | "warn" | "info";
}) {
  return (
    <span
      className={clsx("rounded-full px-2.5 py-1", {
        "bg-gray-100 text-gray-700": tone === "neutral",
        "bg-green-100 text-green-800": tone === "ok",
        "bg-amber-100 text-amber-800": tone === "warn",
        "bg-sky-100 text-sky-800": tone === "info",
      })}
    >
      {children}
    </span>
  );
}
