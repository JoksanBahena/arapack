"use client";

import { setSheetActive } from "@/app/lib/actions";
import { Toast } from "@/app/lib/alerts";
import { errorOf } from "@/app/lib/forms";
import clsx from "clsx";
import { useOptimistic, useTransition } from "react";

// Láminas · interruptor Activo. Con useOptimistic el interruptor cambia al instante y, si el
// servidor responde con error, React lo regresa solo a su valor real.
export default function ActiveToggle({
  id,
  active,
  label,
}: {
  id: string;
  active: boolean;
  /** Texto para lectores de pantalla, p. ej. "Rollo 110 cm activo". */
  label: string;
}) {
  const [optimistic, setOptimistic] = useOptimistic(active);
  const [pending, startTransition] = useTransition();

  const toggle = () =>
    startTransition(async () => {
      const next = !optimistic;
      setOptimistic(next);
      const result = await setSheetActive(id, next);
      if (!result.ok) Toast.fire({ icon: "error", title: errorOf(result, "No se pudo cambiar el rollo") });
    });

  return (
    <button
      type="button"
      role="switch"
      aria-checked={optimistic}
      aria-label={label}
      onClick={toggle}
      disabled={pending}
      className={clsx(
        "relative inline-flex h-5 w-9 flex-none items-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-wait",
        optimistic ? "bg-success" : "bg-border-strong"
      )}
    >
      <span
        className={clsx(
          "inline-block h-4 w-4 rounded-full bg-white shadow transition-transform",
          optimistic ? "translate-x-[18px]" : "translate-x-0.5"
        )}
      />
    </button>
  );
}
