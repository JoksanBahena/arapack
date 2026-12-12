import {
  fetchBoxCounts,
  fetchBoxesPages,
  fetchBoxOrNull,
  fetchCurrentUser,
  fetchFilteredBoxes,
} from "@/app/lib/data";
import { buttonClasses } from "@/app/ui/button";
import BoxCard from "@/app/ui/cajas/box-card";
import { parseBoxView } from "@/app/ui/cajas/box-status";
import BoxStatusTabs from "@/app/ui/cajas/status-tabs";
import CajasTable from "@/app/ui/cajas/table";
import Pagination from "@/app/ui/pagination";
import Search from "@/app/ui/search";
import { PlusIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = { title: "Cajas" };

function CardSkeleton() {
  return <div className="h-[560px] animate-pulse rounded-lg border border-line bg-surface-raised" />;
}

// Cajas · propuesta A "Lista con ficha al lado": al elegir una fila, su ficha (dibujo de la
// lámina, rollos donde se puede correr y últimas órdenes) aparece a la derecha.
export default async function Page(props: {
  searchParams?: Promise<{ query?: string; page?: string; estado?: string; caja?: string }>;
}) {
  const searchParams = await props.searchParams;
  const query = searchParams?.query || "";
  const currentPage = Number(searchParams?.page) || 1;
  const view = parseBoxView(searchParams?.estado);
  const chosen = searchParams?.caja;

  const [boxes, totalPages, counts, user, chosenBox] = await Promise.all([
    fetchFilteredBoxes(query, currentPage, view),
    fetchBoxesPages(query, view),
    fetchBoxCounts(query),
    fetchCurrentUser(),
    chosen ? fetchBoxOrNull(chosen) : Promise.resolve(null),
  ]);
  const canEdit = user?.role === "admin" || user?.role === "planner";
  // Sin caja elegida, en pantalla grande se muestra la primera de la página.
  const box = chosenBox ?? boxes[0] ?? null;
  const explicit = !!chosenBox;

  const params = new URLSearchParams();
  if (query) params.set("query", query);
  if (currentPage > 1) params.set("page", String(currentPage));
  if (view !== "todas") params.set("estado", view);
  const listHref = `/dashboard/cajas${params.size ? `?${params}` : ""}`;
  const hrefFor = (symbol: string) => {
    const next = new URLSearchParams(params);
    next.set("caja", symbol);
    return `/dashboard/cajas?${next}`;
  };

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-4 lg:h-full lg:min-h-0">
      <header className="flex flex-none flex-wrap items-end gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-accent-ink">
            Catálogo de fichas técnicas
          </p>
          <h1 className="mt-0.5 font-display text-[28px] font-bold leading-[34px] text-primary">Cajas</h1>
        </div>
        <div className="flex w-full flex-wrap items-start gap-2 sm:ml-auto sm:w-auto">
          <div className="min-w-0 flex-1 sm:w-80 sm:flex-none">
            <Search placeholder="Buscar símbolo, cliente o ECT" />
          </div>
          {canEdit && (
            <Link href="/dashboard/cajas/crear-caja" className={buttonClasses("primary")}>
              <PlusIcon className="h-5 w-5" />
              <span className="hidden sm:inline">Nueva caja</span>
              <span className="sr-only sm:hidden">Nueva caja</span>
            </Link>
          )}
        </div>
      </header>

      <BoxStatusTabs view={view} counts={counts} query={query} />

      <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-5">
        <div className="flex flex-col gap-3 lg:col-span-3 lg:min-h-0">
          <CajasTable boxes={boxes} selected={box?.symbol} hrefFor={hrefFor} query={query} view={view} />
          {totalPages > 1 && (
            <div className="flex flex-none justify-center">
              <Pagination totalPages={totalPages} />
            </div>
          )}
        </div>

        {box && (
          <div
            className={clsx(
              "lg:col-span-2 lg:block lg:min-h-0 lg:overflow-y-auto",
              explicit ? "order-first lg:order-none" : "hidden"
            )}
          >
            <Suspense key={box.symbol} fallback={<CardSkeleton />}>
              <BoxCard box={box} canEdit={canEdit} closeHref={listHref} />
            </Suspense>
          </div>
        )}
      </div>
    </div>
  );
}
