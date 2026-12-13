import { ApiError } from "@/app/lib/api";
import { fetchSheetSummary } from "@/app/lib/data";
import type { SheetsTable } from "@/app/lib/definitions";
import { formatNumber } from "@/app/lib/utils";
import { Badge } from "@/app/ui/badge";
import { buttonClasses } from "@/app/ui/button";
import { XMarkIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import ActiveToggle from "./active-toggle";
import FitBars from "./fit-bars";
import { ectText, papersTotal } from "./sheet-status";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-muted">{title}</h3>
      <div className="mt-1.5">{children}</div>
    </section>
  );
}

const PAPER = "flex justify-between px-2.5 py-1.5";

// Láminas · ficha de un rollo: papeles, cómo se aprovecha con cada caja que cabe y su uso
// en la semana. Se usa al lado de la lista y en la página del rollo.
export default async function SheetCard({
  sheet,
  canEdit,
  closeHref,
}: {
  sheet: SheetsTable;
  canEdit: boolean;
  closeHref?: string;
}) {
  const summary = await fetchSheetSummary(sheet._id).catch((error) => {
    if (error instanceof ApiError) return null;
    throw error;
  });
  const grams = papersTotal(sheet);

  return (
    <article className="flex flex-col gap-4 rounded-lg border border-line bg-surface-raised px-5 py-[18px]">
      <header className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="flex flex-wrap items-center gap-2">
            <span className="font-display text-[22px] font-bold text-primary">Rollo {sheet.roll_width} cm</span>
            <Badge tone={sheet.status ? "success" : "neutral"}>{sheet.status ? "Activo" : "Inactivo"}</Badge>
          </h2>
          <p className="mt-0.5 text-[13px] text-ink-muted">
            ECT {ectText(sheet.ect)} · {sheet.speed} m/min
            {sheet.description ? ` · ${sheet.description}` : ""}
          </p>
        </div>
        {closeHref && (
          <Link href={closeHref} className="rounded-md p-1.5 text-ink-muted hover:bg-surface-sunken lg:hidden" aria-label="Cerrar ficha">
            <XMarkIcon className="h-5 w-5" />
          </Link>
        )}
      </header>

      <Section title="Papeles">
        <div className="flex flex-col gap-0.5 text-[13px]">
          <div className={`${PAPER} rounded-t bg-kraft-100`}>
            <span>Liner exterior</span>
            <b>{sheet.p1} g</b>
          </div>
          <div className={PAPER} style={{ background: "repeating-linear-gradient(90deg,#E8D3BD 0 6px,#E2CBB2 6px 9px)" }}>
            <span>Médium (corrugado)</span>
            <b>{sheet.p2} g</b>
          </div>
          <div className={`${PAPER} rounded-b bg-kraft-100`}>
            <span>Liner interior</span>
            <b>{sheet.p3} g</b>
          </div>
          <div className="flex justify-between px-0.5 pt-1.5">
            <span className="text-ink-muted">Gramaje {grams === sheet.grams ? "total" : "registrado"}</span>
            <b>{sheet.grams} g/m²</b>
          </div>
        </div>
      </Section>

      <Section title={`Cómo se aprovecha con cada caja${summary ? ` (${summary.fits.length})` : ""}`}>
        {summary ? (
          <>
            <FitBars fits={summary.fits} rollWidth={sheet.roll_width} />
            <p className="mt-1.5 text-xs text-ink-muted">
              Rayado = refile si la caja va sola; el programa lo reduce juntando dos cajas del mismo ECT. En rojo,
              más de 8 cm: requiere autorización.
            </p>
          </>
        ) : (
          <p className="text-[13px] text-ink-muted">No se pudo calcular.</p>
        )}
      </Section>

      <dl className="grid grid-cols-1 gap-x-[18px] text-[13px] sm:grid-cols-2">
        <div className="flex justify-between gap-3 border-t border-line py-[7px]">
          <dt className="text-ink-muted">Esta semana</dt>
          <dd className="font-semibold">
            {!summary
              ? "—"
              : summary.week_runs
                ? `${summary.week_runs} ${summary.week_runs === 1 ? "corrida" : "corridas"} · ${formatNumber(summary.week_meters)} m`
                : "Sin corridas"}
          </dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-line py-[7px]">
          <dt className="text-ink-muted">Metros en almacén</dt>
          <dd className="font-semibold">{sheet.available_meters ? `${formatNumber(sheet.available_meters)} m` : "—"}</dd>
        </div>
      </dl>

      {sheet.boxes.length > 0 && (
        <Section title="Cajas preferidas">
          <ul className="flex flex-wrap gap-1.5">
            {sheet.boxes.map((b) => (
              <li key={b}>
                <Link
                  href={`/dashboard/cajas?caja=${encodeURIComponent(b)}`}
                  className="inline-flex rounded-sm bg-primary-soft px-2 py-0.5 font-mono text-xs font-semibold text-primary-ink hover:underline"
                >
                  {b}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-xs text-ink-muted">Si dos rollos empatan en refile, el programa usa este para estas cajas.</p>
        </Section>
      )}

      {canEdit && (
        <footer className="flex flex-wrap items-center gap-2 pt-1">
          <Link href={`/dashboard/laminas/${sheet._id}/editar-lamina`} className={buttonClasses("secondary")}>
            Editar
          </Link>
          <Link href={`/dashboard/laminas/crear-lamina?desde=${sheet._id}`} className={buttonClasses("ghost")}>
            Duplicar
          </Link>
          <span className="ml-auto flex items-center gap-2 text-[13px] text-ink-muted">
            Activo
            <ActiveToggle id={sheet._id} active={sheet.status} label={`Rollo ${sheet.roll_width} cm activo`} />
          </span>
        </footer>
      )}
    </article>
  );
}
