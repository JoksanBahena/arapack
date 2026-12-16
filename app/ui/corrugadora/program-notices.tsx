import type { Program } from "@/app/lib/definitions";
import { formatNumber, formatWeekday } from "@/app/lib/utils";
import Link from "next/link";
import type { RunGroup } from "./run-state";

// Corrugadora · avisos de la semana: lo que hay que resolver, en un solo lugar.
export default function ProgramNotices({
  program,
  groups,
  numberOf,
  canEdit,
  onSelectRun,
}: {
  program: Program;
  groups: RunGroup[];
  numberOf: (key: string) => number;
  canEdit: boolean;
  onSelectRun: (group: RunGroup) => void;
}) {
  const refile = groups.filter((g) => !g.produced && g.segments.some((s) => s.authorized_refile));
  const { unassigned, summary } = program;
  const elsewhere = program.elsewhere ?? [];
  // Corridas por producir que sacan piezas de más (se alargan para terminar el otro pedido).
  const surplus = groups.flatMap((g) => {
    const extra = g.produced
      ? 0
      : g.segments.reduce((sum, s) => sum + s.processed_boxes.reduce((t, b) => t + b.surplus, 0), 0);
    return extra > 0 ? [{ group: g, extra }] : [];
  });
  const empty =
    !program.stale && refile.length === 0 && summary.late_orders.length === 0 && unassigned.length === 0 && elsewhere.length === 0 && surplus.length === 0;

  return (
    <section className="flex flex-col gap-2.5 rounded-lg border border-line bg-surface-raised p-4 print:hidden">
      <h2 className="font-display text-[15px] font-bold">Avisos de la semana</h2>
      {empty && (
        <p className="rounded-md bg-success-soft px-3 py-2.5 text-sm font-semibold text-success">
          Todo en orden: nada pendiente por resolver.
        </p>
      )}

      {unassigned.length > 0 && (
        <details className="rounded-md bg-danger-soft px-3 py-2.5 text-sm">
          <summary className="cursor-pointer font-semibold text-danger">
            {unassigned.length === 1 ? "1 pedido" : `${unassigned.length} pedidos`} sin programar completo
          </summary>
          <ul className="mt-2">
            {unassigned.map((u) => (
              <li
                key={`${u.arapack_lot}-${u.reason}`}
                className="flex justify-between gap-3 border-t border-danger/15 py-1.5 text-ink"
              >
                <span>
                  <span className="font-mono text-[13px]">{u.arapack_lot}</span>{" "}
                  <span className="font-semibold">{u.symbol}</span>
                  <span className="block text-xs text-ink-muted">{u.reason}</span>
                </span>
                <span className="whitespace-nowrap font-mono text-[13px]">
                  faltan {formatNumber(u.pending)}
                </span>
              </li>
            ))}
          </ul>
          {canEdit && <p className="mt-2 text-xs text-ink-muted">Regenera el programa para intentar incluirlos.</p>}
        </details>
      )}

      {refile.map((g) => (
        <button
          key={g.key}
          onClick={() => onSelectRun(g)}
          className="rounded-md bg-warning-soft px-3 py-2.5 text-left text-sm font-semibold text-warning hover:brightness-[0.97]"
        >
          C{numberOf(g.key)} ({formatWeekday(g.segments[0].scheduled_date)}) tiene refile de{" "}
          {g.segments[0].refile} cm por autorizar →
        </button>
      ))}

      {program.stale && (
        <p className="rounded-md bg-warning-soft px-3 py-2.5 text-sm font-semibold text-warning">
          Cambió un pedido de este programa (fecha, cantidad o cancelación) o la producción real fue
          distinta a la planeada.
          {canEdit ? " Regenera para actualizarlo." : ""}
        </p>
      )}

      {summary.late_orders.length > 0 && (
        <p className="rounded-md bg-warning-soft px-3 py-2.5 text-sm font-semibold text-warning">
          Terminan después de su fecha de entrega:{" "}
          <span className="font-mono text-[13px]">{summary.late_orders.join(", ")}</span>
        </p>
      )}

      {surplus.length > 0 && (
        <details className="rounded-md bg-primary-soft px-3 py-2.5 text-sm text-primary-ink">
          <summary className="cursor-pointer font-semibold">
            {formatNumber(surplus.reduce((sum, s) => sum + s.extra, 0))} piezas de más en{" "}
            {surplus.length === 1 ? "1 corrida" : `${surplus.length} corridas`}
          </summary>
          <p className="mt-1.5 text-xs text-ink">
            Se alargan un poco para terminar los dos pedidos y no dejar una corrida de pocos metros.
          </p>
          <ul className="mt-1">
            {surplus.map(({ group, extra }) => (
              <li key={group.key}>
                <button
                  onClick={() => onSelectRun(group)}
                  className="flex w-full justify-between gap-3 py-1 text-left hover:underline"
                >
                  <span className="font-semibold">
                    C{numberOf(group.key)} ({formatWeekday(group.segments[0].scheduled_date)})
                  </span>
                  <span className="font-mono text-[13px]">+{formatNumber(extra)}</span>
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}

      {elsewhere.length > 0 && (
        <div className="rounded-md bg-primary-soft px-3 py-2.5 text-sm text-primary-ink">
          <ul>
            {elsewhere.map((e) => (
              <li key={`${e.year}-${e.week}`}>
                {e.orders} pedido(s) ya están en la{" "}
                <Link
                  href={`/dashboard/corrugadora?year=${e.year}&week=${e.week}`}
                  className="font-semibold underline"
                >
                  semana {e.week} · {e.year}
                </Link>{" "}
                ({e.status === "PUBLICADO" ? "publicada" : "borrador"}).
              </li>
            ))}
          </ul>
          <p className="mt-1 text-ink">
            Un pedido no se programa dos veces. Para moverlo aquí, quita su corrida en esa semana y
            vuelve a generar esta.
          </p>
        </div>
      )}
    </section>
  );
}
