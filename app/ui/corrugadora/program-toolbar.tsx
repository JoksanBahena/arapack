"use client";

import { generateProgram, publishProgram } from "@/app/lib/actions";
import { showConfirmDialog, Toast } from "@/app/lib/alerts";
import type { Program } from "@/app/lib/definitions";
import { formatDateToLocal, formatTime } from "@/app/lib/utils";
import {
  ArrowPathIcon,
  CheckBadgeIcon,
  ExclamationTriangleIcon,
  PrinterIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import clsx from "clsx";
import { useTransition } from "react";

export default function ProgramToolbar({ program, canEdit }: { program: Program; canEdit: boolean }) {
  const [pending, startTransition] = useTransition();
  const hasRuns = program.production_runs.length > 0;
  const published = program.status === "PUBLICADO";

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
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <span
          className={clsx(
            "rounded-full px-3 py-1 text-sm font-medium",
            !program.id && "bg-gray-100 text-gray-600",
            program.id && !published && "bg-amber-100 text-amber-800",
            published && "bg-green-100 text-green-800"
          )}
        >
          {!program.id ? "Sin programa" : published ? "Publicado" : "Borrador"}
        </span>
        {program.generated_at && (
          <span className="text-sm text-gray-500">
            Generado el {formatDateToLocal(program.generated_at)} a las{" "}
            {formatTime(program.generated_at)}
          </span>
        )}

        <div className="ml-auto flex flex-wrap gap-2 print:hidden">
          {canEdit && (
            <button
              onClick={onGenerate}
              disabled={pending}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-60"
            >
              {pending ? (
                <ArrowPathIcon className="h-5 w-5 animate-spin" />
              ) : (
                <SparklesIcon className="h-5 w-5" />
              )}
              {hasRuns ? "Regenerar programa" : "Generar programa"}
            </button>
          )}
          {canEdit && program.id && hasRuns && !published && (
            <button
              onClick={onPublish}
              disabled={pending}
              className="flex items-center gap-2 rounded-lg border border-green-600 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-50 disabled:opacity-60"
            >
              <CheckBadgeIcon className="h-5 w-5" />
              Publicar
            </button>
          )}
          {hasRuns && (
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
            >
              <PrinterIcon className="h-5 w-5" />
              Imprimir
            </button>
          )}
        </div>
      </div>

      {program.stale && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 print:hidden">
          <ExclamationTriangleIcon className="h-5 w-5 shrink-0" />
          Cambiaron pedidos incluidos en este programa (fecha, cantidad o cancelación).
          {canEdit ? " Regenera el programa para actualizarlo." : ""}
        </div>
      )}
    </div>
  );
}
