import type { Program } from "@/app/lib/definitions";
import { formatNumber } from "@/app/lib/utils";
import clsx from "clsx";

type Tone = "neutral" | "good" | "warning" | "danger";

function Stat({
  label,
  value,
  extra,
  tone = "neutral",
}: {
  label: string;
  value: string;
  extra?: string;
  tone?: Tone;
}) {
  return (
    <div
      className={clsx(
        "px-[18px] py-3",
        tone === "warning" ? "bg-warning-soft" : tone === "danger" ? "bg-danger-soft" : "bg-surface-raised"
      )}
    >
      <p
        className={clsx(
          "text-[11px] font-bold uppercase leading-4 tracking-[0.08em]",
          tone === "warning" ? "text-warning" : tone === "danger" ? "text-danger" : "text-ink-muted"
        )}
      >
        {label}
      </p>
      <p
        className={clsx(
          "mt-0.5 font-display text-xl font-semibold",
          tone === "good" && "text-success",
          tone === "warning" && "text-warning",
          tone === "danger" && "text-danger"
        )}
      >
        {value}
        {extra && <span className="ml-1.5 font-sans text-[13px] font-normal text-ink-muted">{extra}</span>}
      </p>
    </div>
  );
}

// Corrugadora · franja de resumen de la semana. Lo que pide atención va en color.
export default function ProgramSummary({ program }: { program: Program }) {
  if (!program.id) {
    return (
      <div className="rounded-lg border border-dashed border-border-strong bg-surface-raised p-10 text-center text-ink-muted">
        Esta semana todavía no tiene programa. Usa “Generar programa” para crearlo a partir de los
        pedidos pendientes.
      </div>
    );
  }

  const { summary, unassigned, production_runs, production } = program;
  const keys = new Set(production_runs.map((r) => r.run_key));
  const produced = [...keys].filter((key) =>
    production_runs.filter((r) => r.run_key === key).every((r) => r.status === "PRODUCIDA")
  ).length;

  return (
    <div className="flex flex-col gap-2">
      <section
        aria-label="Resumen de la semana"
        className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3 xl:grid-cols-6"
      >
        <Stat label="Corridas" value={formatNumber(keys.size)} extra={`· ${produced} producidas`} />
        <Stat label="Metros lineales" value={formatNumber(summary.linear_meters)} />
        <Stat
          label="Refile promedio"
          value={`${summary.average_refile_pct.toFixed(1)} %`}
          tone={summary.average_refile_pct <= 5 ? "good" : "warning"}
        />
        <Stat label="Cambios de rollo" value={formatNumber(summary.roll_changes)} />
        <Stat
          label="Refile por autorizar"
          value={formatNumber(summary.authorized_refile_runs)}
          tone={summary.authorized_refile_runs > 0 ? "warning" : "neutral"}
        />
        <Stat
          label="Sin programar"
          value={unassigned.length === 1 ? "1 pedido" : `${unassigned.length} pedidos`}
          tone={unassigned.length > 0 ? "danger" : "neutral"}
        />
      </section>
      {production.planned_pieces > 0 && (
        <p className="px-1 text-[13px] text-ink-muted">
          <b className="text-ink">Producción real:</b> {formatNumber(production.good_pieces)} piezas buenas de{" "}
          {formatNumber(production.planned_pieces)} planeadas
          {production.actual_meters !== null &&
            ` · ${formatNumber(production.actual_meters)} m corridos de ${formatNumber(production.planned_meters)} planeados`}
          {" · "}
          {production.scrap_pct === null ? "merma sin capturar" : `merma ${production.scrap_pct.toFixed(1)} %`}
        </p>
      )}
    </div>
  );
}
