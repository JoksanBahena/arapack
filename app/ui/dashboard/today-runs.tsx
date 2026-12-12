import type { Program, ProductionRun } from "@/app/lib/definitions";
import { formatNumber, formatTime, formatWeekday, localDay } from "@/app/lib/utils";
import Link from "next/link";

// Inicio · "Corrugadora hoy": las corridas del día, cuál está corriendo y cuál sigue.
// "En producción" se deduce por horario: la corrida programada cuyo horario incluye la hora actual.

type RunState = "produced" | "running" | "next" | "scheduled";

function RunRow({
  segment,
  number,
  state,
  progress,
}: {
  segment: ProductionRun;
  number: number;
  state: RunState;
  progress: number;
}) {
  const { sheet } = segment;
  return (
    <div
      className={
        state === "running"
          ? "flex gap-4 border-t border-white/10 bg-white/[0.06] px-6 py-4"
          : "flex gap-4 border-t border-white/10 px-6 py-4"
      }
    >
      <div className="w-[92px] flex-none font-mono">
        <p className="text-sm">{formatTime(segment.start_time)}</p>
        <p className="text-xs text-white/70">→ {formatTime(segment.end_time)}</p>
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-[15px] font-semibold">
          Corrida {number}
          {segment.segment_count > 1 && (
            <span className="text-sm font-normal text-white/75">
              (parte {segment.segment_index}/{segment.segment_count})
            </span>
          )}
          {state === "running" && (
            <span className="rounded-sm bg-kraft-200 px-2 py-0.5 text-[11px] font-bold text-espresso">
              EN PRODUCCIÓN
            </span>
          )}
          {state === "next" && (
            <span className="rounded-sm border border-white/40 px-2 py-0.5 text-[11px] font-bold">
              SIGUIENTE
            </span>
          )}
          {state === "produced" && (
            <span className="rounded-sm bg-white/15 px-2 py-0.5 text-[11px] font-bold">PRODUCIDA</span>
          )}
          {segment.authorized_refile && state !== "produced" && (
            <span className="rounded-sm bg-warning-soft px-2 py-0.5 text-[11px] font-bold text-warning">
              REFILE POR AUTORIZAR
            </span>
          )}
        </p>
        <p className="mt-1 text-[13px] text-white/80">
          ECT {sheet.ect.join("/")} · Rollo {sheet.roll_width} cm · Papeles {sheet.p1}/{sheet.p2}/
          {sheet.p3} · Refile {segment.refile} cm
          {segment.treatment ? " · Antihumedad" : ""}
          {segment.roll_change ? " · Cambio de rollo antes de iniciar" : ""}
        </p>
        <p className="mt-1 text-[13px] text-white/80">
          {segment.processed_boxes
            .map((b) => `${b.symbol} · ${b.arapack_lot} · ${formatNumber(b.quantity)} pzas`)
            .join("   ·   ")}
        </p>
        {state === "running" && (
          <div
            className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/15"
            role="progressbar"
            aria-label="Avance estimado por horario"
            aria-valuenow={Math.round(progress * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-full bg-kraft-200" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function TodayRuns({ program, now }: { program: Program; now: Date }) {
  // Número de corrida = posición de su grupo (run_key) en el orden de la semana.
  const keys: string[] = [];
  for (const run of [...program.production_runs].sort((a, b) => a.sequence - b.sequence)) {
    if (!keys.includes(run.run_key)) keys.push(run.run_key);
  }
  const numberOf = (run: ProductionRun) => keys.indexOf(run.run_key) + 1;

  const today = localDay(now);
  const segments = [...program.production_runs].sort(
    (a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
  );
  const todays = segments.filter((s) => s.scheduled_date.slice(0, 10) === today);
  const nextDay = segments.find((s) => s.scheduled_date.slice(0, 10) > today);
  const nextDayCount = nextDay
    ? new Set(
        segments
          .filter((s) => s.scheduled_date.slice(0, 10) === nextDay.scheduled_date.slice(0, 10))
          .map((s) => s.run_key)
      ).size
    : 0;

  const t = now.getTime();
  let nextMarked = false;
  const rows = todays.map((segment) => {
    const start = new Date(segment.start_time).getTime();
    const end = new Date(segment.end_time).getTime();
    let state: RunState = "scheduled";
    let progress = 0;
    if (segment.status === "PRODUCIDA") state = "produced";
    else if (start <= t && t < end) {
      state = "running";
      progress = (t - start) / (end - start);
    } else if (t < start && !nextMarked) {
      state = "next";
      nextMarked = true;
    }
    return { segment, state, progress };
  });

  const meters = todays.reduce((sum, s) => sum + s.linear_meters, 0);
  const runCount = new Set(todays.map((s) => s.run_key)).size;
  const lastEnd = todays.length ? todays[todays.length - 1].end_time : null;

  return (
    <section className="rounded-lg bg-sidebar pb-2 pt-6 text-white lg:col-span-2">
      <div className="flex flex-wrap items-baseline gap-3 px-6 pb-4">
        <h2 className="font-display text-xl font-bold">Corrugadora hoy</h2>
        {todays.length > 0 && (
          <span className="text-[13px] text-white/75">
            {runCount} {runCount === 1 ? "corrida" : "corridas"} · {formatNumber(meters)} m
            {lastEnd && ` · termina ${formatTime(lastEnd)}`}
          </span>
        )}
        <Link
          href="/dashboard/corrugadora"
          className="ml-auto text-[13px] font-semibold text-kraft-200 hover:text-white"
        >
          Programa completo →
        </Link>
      </div>

      {!program.id ? (
        <p className="border-t border-white/10 px-6 py-5 text-sm text-white/80">
          La semana {program.week} todavía no tiene programa.{" "}
          <Link href="/dashboard/corrugadora" className="font-semibold text-kraft-200 underline">
            Genéralo desde la corrugadora
          </Link>
          .
        </p>
      ) : todays.length === 0 ? (
        <p className="border-t border-white/10 px-6 py-5 text-sm text-white/80">
          Hoy no hay corridas programadas.
        </p>
      ) : (
        rows.map(({ segment, state, progress }) => (
          <RunRow
            key={segment._id}
            segment={segment}
            number={numberOf(segment)}
            state={state}
            progress={progress}
          />
        ))
      )}

      {nextDay && (
        <p className="border-t border-white/10 px-6 py-3.5 text-[13px] capitalize text-white/75">
          {formatWeekday(nextDay.scheduled_date)}: {nextDayCount}{" "}
          {nextDayCount === 1 ? "corrida programada" : "corridas programadas"}
        </p>
      )}
    </section>
  );
}
