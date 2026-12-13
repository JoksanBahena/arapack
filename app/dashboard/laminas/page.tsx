import {
  fetchCurrentUser,
  fetchFilteredSheets,
  fetchSheetCounts,
  fetchSheetFitCounts,
  fetchSheetOrNull,
  fetchSheetsPages,
} from "@/app/lib/data";
import { buttonClasses } from "@/app/ui/button";
import { parseSheetView } from "@/app/ui/laminas/sheet-status";
import SheetCard from "@/app/ui/laminas/sheet-card";
import SheetStatusTabs from "@/app/ui/laminas/status-tabs";
import LaminasTable from "@/app/ui/laminas/table";
import Pagination from "@/app/ui/pagination";
import Search from "@/app/ui/search";
import { PlusIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = { title: "Láminas" };

function CardSkeleton() {
  return <div className="h-[560px] animate-pulse rounded-lg border border-line bg-surface-raised" />;
}

// Láminas · propuesta A "Lista con ficha al lado": rollos con su interruptor Activo y, a la
// derecha, papeles y cómo se aprovecha el rollo con cada caja que cabe.
export default async function Page(props: {
  searchParams?: Promise<{ query?: string; page?: string; estado?: string; rollo?: string }>;
}) {
  const searchParams = await props.searchParams;
  const query = searchParams?.query || "";
  const currentPage = Number(searchParams?.page) || 1;
  const view = parseSheetView(searchParams?.estado);
  const chosen = searchParams?.rollo;

  const [sheets, totalPages, counts, fitCounts, user, chosenSheet] = await Promise.all([
    fetchFilteredSheets(query, currentPage, view),
    fetchSheetsPages(query, view),
    fetchSheetCounts(query),
    fetchSheetFitCounts(),
    fetchCurrentUser(),
    chosen ? fetchSheetOrNull(chosen) : Promise.resolve(null),
  ]);
  const canEdit = user?.role === "admin" || user?.role === "planner";
  const sheet = chosenSheet ?? sheets[0] ?? null;
  const explicit = !!chosenSheet;

  const params = new URLSearchParams();
  if (query) params.set("query", query);
  if (currentPage > 1) params.set("page", String(currentPage));
  if (view !== "todos") params.set("estado", view);
  const listHref = `/dashboard/laminas${params.size ? `?${params}` : ""}`;
  const hrefFor = (id: string) => {
    const next = new URLSearchParams(params);
    next.set("rollo", id);
    return `/dashboard/laminas?${next}`;
  };

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-4 lg:h-full lg:min-h-0">
      <header className="flex flex-none flex-wrap items-end gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-accent-ink">Rollos de la corrugadora</p>
          <h1 className="mt-0.5 font-display text-[28px] font-bold leading-[34px] text-primary">Láminas</h1>
        </div>
        <div className="flex w-full flex-wrap items-start gap-2 sm:ml-auto sm:w-auto">
          <div className="min-w-0 flex-1 sm:w-72 sm:flex-none">
            <Search placeholder="Buscar ancho, ECT o caja" />
          </div>
          {canEdit && (
            <Link href="/dashboard/laminas/crear-lamina" className={buttonClasses("primary")}>
              <PlusIcon className="h-5 w-5" />
              <span className="hidden sm:inline">Nuevo rollo</span>
              <span className="sr-only sm:hidden">Nuevo rollo</span>
            </Link>
          )}
        </div>
      </header>

      <SheetStatusTabs view={view} counts={counts} query={query} />

      <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-5">
        <div className="flex flex-col gap-3 lg:col-span-3 lg:min-h-0">
          <LaminasTable
            sheets={sheets}
            fitCounts={fitCounts}
            selected={sheet?._id}
            hrefFor={hrefFor}
            canEdit={canEdit}
            query={query}
            view={view}
          />
          {totalPages > 1 && (
            <div className="flex flex-none justify-center">
              <Pagination totalPages={totalPages} />
            </div>
          )}
        </div>

        {sheet && (
          <div className={clsx("lg:col-span-2 lg:block lg:min-h-0 lg:overflow-y-auto", explicit ? "order-first lg:order-none" : "hidden")}>
            <Suspense key={sheet._id} fallback={<CardSkeleton />}>
              <SheetCard sheet={sheet} canEdit={canEdit} closeHref={listHref} />
            </Suspense>
          </div>
        )}
      </div>
    </div>
  );
}
