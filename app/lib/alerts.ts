// Avisos y confirmaciones de la app, sin librerías.
//
// Este archivo es solo el "estado" (qué avisos hay y qué se está preguntando); se guarda fuera de
// React para poder llamarlo desde cualquier función. Quien lo dibuja es app/ui/feedback.tsx,
// montado una sola vez en app/layout.tsx, así los avisos sobreviven al cambiar de página.

import type { ReactNode } from "react";

export type ToastKind = "success" | "error" | "info";
export type ToastItem = { id: number; kind: ToastKind; text: string };

export type ConfirmOptions = {
  title: string;
  text?: string;
  /** Contenido propio (una ficha, una lista…) cuando una frase no alcanza. */
  details?: ReactNode;
  /** Texto del botón que sigue adelante: di la acción ("Quitar"), no "Sí". */
  confirm: string;
  cancel?: string;
  /** Acción que borra o no tiene vuelta atrás: botón rojo y el foco empieza en cancelar. */
  danger?: boolean;
};
type PendingConfirm = ConfirmOptions & { answer: (ok: boolean) => void };

type State = { toasts: ToastItem[]; confirm: PendingConfirm | null };

const MAX_TOASTS = 3;
const EMPTY: State = { toasts: [], confirm: null };
let state: State = EMPTY;
let nextId = 1;
const listeners = new Set<() => void>();

function update(change: Partial<State>) {
  // Siempre un objeto nuevo: así useSyncExternalStore detecta el cambio.
  state = { ...state, ...change };
  listeners.forEach((listener) => listener());
}

export const feedbackStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  get: () => state,
  getServer: () => EMPTY,
};

function show(kind: ToastKind, text: string) {
  update({ toasts: [...state.toasts, { id: nextId++, kind, text }].slice(-MAX_TOASTS) });
}

/** Aviso breve que se quita solo: `toast.success("Envío registrado")`. */
export const toast = {
  success: (text: string) => show("success", text),
  error: (text: string) => show("error", text),
  info: (text: string) => show("info", text),
};

export function dismissToast(id: number) {
  update({ toasts: state.toasts.filter((item) => item.id !== id) });
}

/**
 * Pregunta antes de una acción importante y espera la respuesta:
 * `if (!(await confirmDialog({ title, text, confirm: "Quitar" }))) return;`
 * Cerrar con Escape o tocar fuera cuenta como cancelar.
 */
export function confirmDialog(options: ConfirmOptions): Promise<boolean> {
  state.confirm?.answer(false);
  return new Promise((resolve) => {
    update({
      confirm: {
        ...options,
        answer: (ok) => {
          update({ confirm: null });
          resolve(ok);
        },
      },
    });
  });
}
