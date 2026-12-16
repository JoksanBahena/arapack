"use client";

import { changeBoxStatus } from "@/app/lib/actions";
import { confirmDialog, toast } from "@/app/lib/alerts";
import type { BoxStatus } from "@/app/lib/definitions";
import { errorOf } from "@/app/lib/forms";
import { buttonClasses } from "@/app/ui/button";
import { EllipsisHorizontalIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { BOX_STATUS_LABEL } from "./box-status";

const CONFIRM: Record<BoxStatus, { title: string; text: string; button: string }> = {
  APPROVED: {
    title: "¿Aprobar esta caja?",
    text: "Queda lista para pedirse y programarse.",
    button: "Aprobar",
  },
  PENDING: {
    title: "¿Regresar la caja a pendiente?",
    text: "Se podrá seguir pidiendo, pero quedará marcada para revisar.",
    button: "Marcar pendiente",
  },
  OBSOLETE: {
    title: "¿Marcar la caja como obsoleta?",
    text: "Ya no aparecerá al capturar órdenes y sus órdenes abiertas dejarán de programarse. Se puede reactivar después.",
    button: "Marcar obsoleta",
  },
};

// Cajas · menú ⋯ para cambiar el estado de la caja.
export default function BoxStatusMenu({
  id,
  symbol,
  status,
}: {
  id: string;
  symbol: string;
  status: BoxStatus;
}) {
  const router = useRouter();
  const menu = useRef<HTMLDetailsElement>(null);
  const options: BoxStatus[] =
    status === "APPROVED" ? ["PENDING", "OBSOLETE"] : status === "PENDING" ? ["APPROVED", "OBSOLETE"] : ["APPROVED"];

  const change = async (next: BoxStatus) => {
    menu.current?.removeAttribute("open");
    const c = CONFIRM[next];
    const ok = await confirmDialog({
      title: c.title,
      text: c.text,
      confirm: c.button,
      cancel: "Volver",
      danger: next === "OBSOLETE",
    });
    if (!ok) return;
    const result = await changeBoxStatus(id, next);
    if (result.ok) {
      router.refresh();
      toast.success(`${symbol}: ${BOX_STATUS_LABEL[next].toLowerCase()}`);
    } else {
      toast.error(errorOf(result, "No se pudo cambiar el estado"));
    }
  };

  return (
    <details ref={menu} className="relative">
      <summary
        className={clsx(buttonClasses("ghost"), "list-none [&::-webkit-details-marker]:hidden")}
        aria-label="Más acciones"
      >
        <EllipsisHorizontalIcon className="h-6 w-6" />
      </summary>
      <div className="absolute bottom-full right-0 z-20 mb-1 w-56 rounded-lg border border-line bg-surface-raised p-1 shadow-md">
        {options.map((next) => (
          <button
            key={next}
            type="button"
            onClick={() => change(next)}
            className={clsx(
              "block w-full rounded-md px-3 py-2 text-left text-sm",
              next === "OBSOLETE" ? "font-semibold text-danger hover:bg-danger-soft" : "hover:bg-surface-sunken"
            )}
          >
            {next === "APPROVED" ? (status === "OBSOLETE" ? "Reactivar caja" : "Aprobar caja") : CONFIRM[next].button}
          </button>
        ))}
      </div>
    </details>
  );
}
