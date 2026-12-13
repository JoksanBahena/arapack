"use client";

import { MagnifyingGlassIcon, PlusIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { useEffect, useId, useMemo, useRef, useState } from "react";

export type PickerOption = {
  value: string;
  label: string;
  /** Texto secundario (p. ej. el cliente de la caja). */
  detail?: string;
  /** Color para mostrar junto a la opción (tintas). */
  swatch?: string;
};

const normalize = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Guía de estilos Arapack → "Agregar" con búsqueda. Reemplaza a la lista desplegable cuando hay
// muchas opciones (tintas, cajas): se abre un buscador; flechas para moverse, Enter para elegir,
// Escape para cerrar.
export default function AddPicker({
  label,
  options,
  onAdd,
  disabled,
  emptyText = "Sin opciones",
}: {
  label: string;
  options: PickerOption[];
  onAdd: (value: string) => void;
  disabled?: boolean;
  emptyText?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    return options.filter((o) => !q || normalize(`${o.label} ${o.detail ?? ""}`).includes(q));
  }, [options, query]);

  // Cerrar al dar clic fuera.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    setQuery("");
    setActive(0);
    button.current?.focus();
  };
  const choose = (o?: PickerOption) => {
    if (!o) return;
    onAdd(o.value);
    close();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault(); // no enviar el formulario
      choose(results[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        disabled={disabled}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-dashed border-border-strong bg-surface-raised px-3.5 text-[13px] font-semibold text-primary hover:bg-primary-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50"
      >
        <PlusIcon className="h-4 w-4" />
        {label}
      </button>
      {open && (
        <div className="absolute left-0 z-30 mt-1.5 w-72 overflow-hidden rounded-lg border border-line bg-surface-raised shadow-lg">
          <div className="flex items-center gap-2 border-b border-line px-3">
            <MagnifyingGlassIcon className="h-4 w-4 flex-none text-ink-muted" aria-hidden />
            <input
              autoFocus
              role="combobox"
              aria-expanded="true"
              aria-controls={`${id}-list`}
              aria-activedescendant={results[active] ? `${id}-${active}` : undefined}
              aria-label={label}
              placeholder="Buscar…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              className="h-10 min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-ink placeholder:text-ink-muted focus:ring-0"
            />
          </div>
          <ul id={`${id}-list`} role="listbox" aria-label={label} className="max-h-64 overflow-y-auto py-1">
            {results.length === 0 ? (
              <li className="px-3 py-2.5 text-sm text-ink-muted">{options.length ? "Nada coincide" : emptyText}</li>
            ) : (
              results.map((o, i) => (
                <li
                  key={o.value}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    choose(o);
                  }}
                  onMouseEnter={() => setActive(i)}
                  className={clsx(
                    "flex cursor-pointer items-center gap-2 px-3 py-2 text-sm",
                    i === active ? "bg-primary-soft" : ""
                  )}
                >
                  {o.swatch && (
                    <span className="h-3.5 w-3.5 flex-none rounded-full border border-black/15" style={{ background: o.swatch }} aria-hidden />
                  )}
                  <span className="min-w-0 flex-1 truncate">{o.label}</span>
                  {o.detail && <span className="truncate text-xs text-ink-muted">{o.detail}</span>}
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
