"use client";

import { dismissToast, feedbackStore, type ToastItem, type ToastKind } from "@/app/lib/alerts";
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  InformationCircleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import clsx from "clsx";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "./button";

const KINDS: Record<ToastKind, { icon: typeof CheckCircleIcon; color: string; bar: string; ms: number }> = {
  success: { icon: CheckCircleIcon, color: "text-success", bar: "bg-success", ms: 4000 },
  info: { icon: InformationCircleIcon, color: "text-primary-ink", bar: "bg-primary", ms: 5000 },
  // Un error se lee con más calma que un "listo".
  error: { icon: ExclamationCircleIcon, color: "text-danger", bar: "bg-danger", ms: 8000 },
};

/** Dibuja los avisos y la confirmación. Va una sola vez, en app/layout.tsx. */
export default function Feedback() {
  // El estado vive fuera de React (app/lib/alerts.ts): este hook vuelve a dibujar cuando cambia.
  const { toasts, confirm } = useSyncExternalStore(
    feedbackStore.subscribe,
    feedbackStore.get,
    feedbackStore.getServer
  );
  return (
    <>
      <ConfirmDialog confirm={confirm} />
      <Toasts items={toasts} />
    </>
  );
}

function Toasts({ items }: { items: ToastItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const newest = items.at(-1)?.id;

  // Un <dialog> abierto tapa todo lo demás, sin importar el z-index. Con popover el aviso sube a esa
  // misma capa; al llegar uno nuevo se vuelve a abrir para quedar encima del último diálogo.
  useEffect(() => {
    const box = ref.current;
    if (!box?.showPopover) return;
    if (box.matches(":popover-open")) box.hidePopover();
    if (newest !== undefined) box.showPopover();
  }, [newest]);

  return (
    <div
      ref={ref}
      popover="manual"
      aria-live="polite"
      className="inset-x-4 bottom-auto top-4 m-0 w-auto overflow-visible border-0 bg-transparent p-0 sm:left-auto sm:w-96 print:hidden"
    >
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <Toast key={item.id} item={item} />
        ))}
      </ul>
    </div>
  );
}

function Toast({ item }: { item: ToastItem }) {
  const { icon: Icon, color, bar, ms } = KINDS[item.kind];
  const [paused, setPaused] = useState(false);

  // Se quita solo; con el cursor o el foco encima espera, para alcanzar a leerlo.
  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => dismissToast(item.id), ms);
    return () => clearTimeout(timer);
  }, [item.id, ms, paused]);

  return (
    <li
      role={item.kind === "error" ? "alert" : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative flex animate-toast-in items-start gap-3 overflow-hidden rounded-lg border border-line bg-surface-raised py-3 pl-5 pr-2 text-ink shadow-lg motion-reduce:animate-none"
    >
      <span className={clsx("absolute inset-y-0 left-0 w-1", bar)} aria-hidden="true" />
      <Icon className={clsx("mt-px h-[22px] w-[22px] flex-none", color)} aria-hidden="true" />
      <p className="min-w-0 flex-1 break-words text-sm font-semibold leading-6">{item.text}</p>
      <button
        type="button"
        onClick={() => dismissToast(item.id)}
        aria-label="Cerrar aviso"
        className="flex-none rounded-md p-1 text-ink-muted hover:bg-surface-sunken hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
      >
        <XMarkIcon className="h-4 w-4" />
      </button>
    </li>
  );
}

function ConfirmDialog({ confirm }: { confirm: ReturnType<typeof feedbackStore.get>["confirm"] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const confirmButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !confirm) return;
    dialog.showModal(); // pone el foco en el primer botón: cancelar
    if (!confirm.danger) confirmButton.current?.focus();
    return () => dialog.close();
  }, [confirm]);

  const cancel = () => confirm?.answer(false);

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-text"
      // Escape: se responde "no" y el efecto cierra el diálogo.
      onCancel={(e) => {
        e.preventDefault();
        cancel();
      }}
      // El navegador puede forzar el cierre (p. ej. con un segundo Escape): también es un "no".
      onClose={() => !ref.current?.open && cancel()}
      onClick={(e) => e.target === ref.current && cancel()}
      className={clsx(
        confirm?.details ? "w-[min(520px,calc(100vw-2rem))]" : "w-[min(440px,calc(100vw-2rem))]",
        "rounded-lg border border-line bg-surface-raised p-0 text-ink shadow-lg backdrop:bg-ink/40"
      )}
    >
      {confirm && (
        <div className="p-6">
          <h2 id="confirm-title" className="font-display text-lg font-bold text-primary">
            {confirm.title}
          </h2>
          <div id="confirm-text">
            {confirm.text && <p className="mt-2 text-sm text-ink-muted">{confirm.text}</p>}
            {confirm.details && <div className="mt-4">{confirm.details}</div>}
          </div>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <Button type="button" variant="secondary" onClick={cancel}>
              {confirm.cancel ?? "Cancelar"}
            </Button>
            <Button
              ref={confirmButton}
              type="button"
              variant={confirm.danger ? "danger" : "primary"}
              onClick={() => confirm.answer(true)}
            >
              {confirm.confirm}
            </Button>
          </div>
        </div>
      )}
    </dialog>
  );
}
