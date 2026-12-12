"use client";

import { generateProgram, publishProgram } from "@/app/lib/actions";
import { showConfirmDialog, Toast } from "@/app/lib/alerts";
import type { Program } from "@/app/lib/definitions";
import { formatDateToLocal, formatTime, mondayOfIsoWeek, shiftWeek } from "@/app/lib/utils";
import { Badge } from "@/app/ui/badge";
import { buttonClasses } from "@/app/ui/button";
import {
  ArrowPathIcon,
  CheckBadgeIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PrinterIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { useTransition } from "react";

function weekHref(year: number, week: number) {
  return `/dashboard/corrugadora?year=${year}&week=${week}`;
}

function weekRange(year: number, week: number) {
  const monday = mondayOfIsoWeek(year, week);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const fmt = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short" });
  return `${fmt.format(monday)} – ${fmt.format(sunday)} ${sunday.getFullYear()}`;
}

const arrowClasses =
  "flex h-10 w-10 flex-none items-center justify-center rounded-md border border-border-strong bg-surface-raised text-ink hover:bg-surface-sunken focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus print:hidden";

// Corrugadora · encabezado: semana (con flechas), estado del programa y acciones.
export default function ProgramHeader({
  program,
  year,
  week,
  isCurrentWeek,
  currentWeekHref,
  canEdit,
}: {
  program: Program;
  year: number;
  week: number;
  isCurrentWeek: boolean;
  currentWeekHref: string;
  canEdit: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const hasRuns = program.production_runs.length > 0;
  const published = program.status === "PUBLICADO";
  const prev = shiftWeek(year, week, -1);
  const next = shiftWeek(year, week, 1);

  const generate = (force: boolean) =>
    startTransition(async () => {
      const result = await generateProgram(program.year, program.week, force);
      if (result.ok) {
        const runs = result.data?.summary.runs ?? 0;
        const elsewhere = result.data?.elsewhere.length ?? 0;
        Toast.fire({
          icon: runs || !elsewhere ? "success" : "info",
          title: runs
            ? `Programa generado: ${runs} corridas`
            : elsewhere
              ? "Los pedidos pendientes ya están programados en otra semana"
              : "No hay pedidos pendientes por programar",
        });
      } else {
        Toast.fire({ icon: "error", title: result.error });
      }
    });

  const onGenerate = () => {
    if (published) {
      showConfirmDialog(
        "El programa ya está publicado",
        "Al regenerarlo se reemplazan las corridas que no se han producido y vuelve a borrador.",
        "Regenerar",
        "Cancelar",
        () => generate(true)
      );
    } else if (hasRuns) {
      showConfirmDialog(
        "¿Regenerar el programa?",
        "Se perderán los cambios manuales de las corridas que no se han producido.",
        "Regenerar",
        "Cancelar",
        () => generate(false)
      );
    } else {
      generate(false);
    }
  };

  const onPublish = () =>
    showConfirmDialog(
      "¿Publicar el programa?",
      "El programa quedará listo para piso de producción.",
      "Publicar",
      "Cancelar",
      () =>
        startTransition(async () => {
          const result = await publishProgram(program.id!);
          Toast.fire(
            result.ok
              ? { icon: "success", title: "Programa publicado" }
              : { icon: "error", title: result.error }
          );
        })
    );

  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <Link href={weekHref(prev.year, prev.week)} className={arrowClasses} aria-label="Semana anterior">
        <ChevronLeftIcon className="h-5 w-5" />
      </Link>
      <div className="min-w-0 flex-1 text-center sm:flex-none sm:text-left">
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-accent-ink">
          Programa de corrugadora · {weekRange(year, week)}
        </p>
        <h1 className="mt-0.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-display text-2xl font-bold text-primary sm:justify-start sm:text-[28px] sm:leading-[34px]">
          Semana {week}
          <Badge tone={!program.id ? "neutral" : published ? "success" : "warning"} className="font-sans">
            {!program.id ? "Sin programa" : published ? "Publicado" : "Borrador"}
          </Badge>
        </h1>
      </div>
      <Link href={weekHref(next.year, next.week)} className={arrowClasses} aria-label="Semana siguiente">
        <ChevronRightIcon className="h-5 w-5" />
      </Link>
      {!isCurrentWeek && (
        <Link href={currentWeekHref} className="text-sm font-semibold text-primary underline print:hidden">
          Ir a esta semana
        </Link>
      )}

      <div className="flex w-full flex-wrap items-center gap-2 sm:ml-auto sm:w-auto print:hidden">
        {program.generated_at && (
          <span className="mr-1 hidden text-xs text-ink-muted xl:inline">
            Generado el {formatDateToLocal(program.generated_at)} a las {formatTime(program.generated_at)}
          </span>
        )}
        {hasRuns && (
          <button onClick={() => window.print()} className={buttonClasses("secondary")}>
            <PrinterIcon className="h-5 w-5" />
            Imprimir
          </button>
        )}
        {canEdit && program.id && hasRuns && !published && (
          <button onClick={onPublish} disabled={pending} className={buttonClasses("accent")}>
            <CheckBadgeIcon className="h-5 w-5" />
            Publicar
          </button>
        )}
        {canEdit && (
          <button onClick={onGenerate} disabled={pending} className={buttonClasses("primary")}>
            {pending ? (
              <ArrowPathIcon className="h-5 w-5 animate-spin" />
            ) : (
              <SparklesIcon className="h-5 w-5" />
            )}
            {hasRuns ? "Regenerar programa" : "Generar programa"}
          </button>
        )}
      </div>
    </header>
  );
}
