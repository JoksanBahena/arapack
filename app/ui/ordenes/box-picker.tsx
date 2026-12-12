"use client";

import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { useId, useMemo, useState } from "react";

export type BoxOption = {
  symbol: string;
  client: string;
  type: string;
  flute: string;
  liner: string;
  ect: number;
  inks: number;
};

const MAX_RESULTS = 8;

/** Minúsculas y sin acentos: "Lácteo" y "lacteo" encuentran lo mismo. */
const normalize = (text: string) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export const boxSpecs = (b: BoxOption) =>
  `${b.type} · flauta ${b.flute} · ${b.liner} · ECT ${b.ect} · ${b.inks} ${b.inks === 1 ? "tinta" : "tintas"}`;

// Nueva orden · buscador de cajas (combobox): escribe símbolo o cliente, flechas para moverte,
// Enter para elegir. Las cajas del cliente de la orden aparecen primero.
export default function BoxPicker({
  boxes,
  preferredClient,
  exclude,
  onSelect,
  onCancel,
  error,
}: {
  boxes: BoxOption[];
  preferredClient?: string;
  exclude: string[];
  onSelect: (box: BoxOption) => void;
  onCancel?: () => void;
  error?: string;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    return boxes
      .filter((b) => !exclude.includes(b.symbol))
      .filter((b) => !q || normalize(b.symbol).includes(q) || normalize(b.client).includes(q))
      .sort((a, b) => {
        const pa = a.client === preferredClient ? 0 : 1;
        const pb = b.client === preferredClient ? 0 : 1;
        return pa - pb || a.symbol.localeCompare(b.symbol);
      })
      .slice(0, MAX_RESULTS);
  }, [boxes, query, preferredClient, exclude]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault(); // no enviar el formulario
      if (results[active]) onSelect(results[active]);
    } else if (e.key === "Escape" && onCancel) {
      e.preventDefault();
      onCancel();
    }
  };

  return (
    <div>
      <div className="ap-field" data-icon="" data-invalid={error ? "" : undefined}>
        <span className="ap-field__icon" aria-hidden>
          <MagnifyingGlassIcon className="h-5 w-5" />
        </span>
        <input
          id={`${id}-input`}
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-activedescendant={results[active] ? `${id}-opt-${active}` : undefined}
          aria-autocomplete="list"
          aria-describedby={error ? `${id}-error` : undefined}
          autoComplete="off"
          autoFocus
          placeholder=" "
          className="ap-field__input"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
        />
        <label htmlFor={`${id}-input`} className="ap-field__label">
          Busca la caja por símbolo o cliente
        </label>
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-danger">
          {error}
        </p>
      )}

      <ul
        id={`${id}-list`}
        role="listbox"
        aria-label="Cajas"
        className="mt-1.5 overflow-hidden rounded-lg border border-line bg-surface-raised shadow-md"
      >
        {results.length === 0 ? (
          <li className="px-3 py-3 text-sm text-ink-muted">
            Ninguna caja coincide. Si es nueva, regístrala primero en Cajas.
          </li>
        ) : (
          results.map((box, i) => (
            <li
              key={box.symbol}
              id={`${id}-opt-${i}`}
              role="option"
              aria-selected={i === active}
              // mousedown en vez de click: así el input no pierde el foco antes de elegir.
              onMouseDown={(e) => {
                e.preventDefault();
                onSelect(box);
              }}
              onMouseEnter={() => setActive(i)}
              className={clsx(
                "cursor-pointer border-t border-line px-3 py-2.5 text-[13px] first:border-t-0",
                i === active ? "bg-primary-soft" : "bg-surface-raised"
              )}
            >
              <span className="font-semibold text-ink">{box.symbol}</span>
              <span className="text-ink-muted"> · {box.client}</span>
              <span className="block text-xs text-ink-muted">{boxSpecs(box)}</span>
            </li>
          ))
        )}
      </ul>
      {onCancel && (
        <button type="button" onClick={onCancel} className="mt-2 text-[13px] font-semibold text-ink-muted underline">
          Cancelar
        </button>
      )}
    </div>
  );
}
