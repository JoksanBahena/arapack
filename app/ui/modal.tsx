"use client";

import { XMarkIcon } from "@heroicons/react/24/outline";
import { useEffect, useRef } from "react";

/**
 * Ventana modal con el <dialog> nativo: atrapa el foco, cierra con Escape y
 * oscurece el fondo sin librerías. `open` la controla el componente padre.
 */
export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  // El <dialog> se abre y cierra con métodos (showModal/close), no con un atributo:
  // por eso se sincroniza con `open` dentro de un efecto.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      // Un clic en el fondo oscuro llega al propio <dialog>: se cierra.
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="modal-title"
      className="w-[min(480px,calc(100vw-2rem))] rounded-lg border border-line bg-surface-raised p-0 text-ink shadow-lg backdrop:bg-ink/40"
    >
      <div className="p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="modal-title" className="font-display text-lg font-bold text-primary">
              {title}
            </h2>
            {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-ink-muted hover:bg-surface-sunken hover:text-ink"
            aria-label="Cerrar"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
