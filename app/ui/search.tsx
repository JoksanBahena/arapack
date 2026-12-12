"use client";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";

/** Largo máximo que acepta el backend en las búsquedas. */
const MAX_LENGTH = 100;

// Buscador de las listas (Órdenes, Cajas, Láminas). Acepta cualquier texto: acentos, ñ, "/", etc.
// Es seguro porque el backend busca el texto literal (lo escapa), no lo usa como expresión regular.
export default function Search({ placeholder }: { placeholder: string }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const handleSearch = useDebouncedCallback((term: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", "1");
    const clean = term.trim();
    if (clean) {
      params.set("query", clean);
    } else {
      params.delete("query");
    }
    replace(`${pathname}?${params.toString()}`);
  }, 400);

  return (
    <div className="relative flex flex-1 flex-shrink-0">
      <label htmlFor="search" className="sr-only">
        Buscar
      </label>
      <input
        id="search"
        type="search"
        maxLength={MAX_LENGTH}
        className="peer block h-10 w-full rounded-lg border border-border-strong bg-surface-raised pl-10 text-sm text-ink placeholder:text-ink-muted focus:border-primary focus:ring-2 focus:ring-primary-soft"
        placeholder={placeholder}
        onChange={(e) => handleSearch(e.target.value)}
        defaultValue={searchParams.get("query")?.toString()}
      />
      <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-muted peer-focus:text-primary" />
    </div>
  );
}
