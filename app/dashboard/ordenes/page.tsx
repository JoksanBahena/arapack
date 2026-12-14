import { fetchPurchaseCounts } from "@/app/lib/data";
import { localDay } from "@/app/lib/utils";
import { buttonClasses } from "@/app/ui/button";
import { parseView } from "@/app/ui/ordenes/order-status";
import StatusTabs from "@/app/ui/ordenes/status-tabs";
import OrdenesTable from "@/app/ui/ordenes/table";
import Pagination from "@/app/ui/pagination";
import Search from "@/app/ui/search";
import { PurchasesTableSkeleton } from "@/app/ui/skeletons";
import { PlusIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = { title: "Órdenes" };

/** Órdenes por página (el tamaño de página por defecto de la API). */
const PAGE_SIZE = 10;

// Órdenes · propuesta A "Lista con filtros": botones por estado, avance de producción y envío,
// y qué tan cerca (o atrasada) está cada entrega.
export default async function Page(props: {
  searchParams?: Promise<{ query?: string; page?: string; view?: string }>;
}) {
  const searchParams = await props.searchParams;
  const query = searchParams?.query || "";
  const currentPage = Number(searchParams?.page) || 1;
  const view = parseView(searchParams?.view);
  const counts = await fetchPurchaseCounts(query);
  const totalPages = Math.ceil(counts[view] / PAGE_SIZE);

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-4 md:h-full md:min-h-0">
      <header className="flex flex-none flex-wrap items-end gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-accent-ink">
            Pedidos de clientes
          </p>
          <h1 className="mt-0.5 font-display text-[28px] font-bold leading-[34px] text-primary">Órdenes</h1>
        </div>
        <div className="flex w-full flex-wrap items-start gap-2 sm:ml-auto sm:w-auto">
          <div className="min-w-0 flex-1 sm:w-80 sm:flex-none">
            <Search placeholder="Buscar lote, orden, cliente o caja" />
          </div>
          <Link href="/dashboard/ordenes/crear-orden" className={buttonClasses("primary")}>
            <PlusIcon className="h-5 w-5" />
            <span className="hidden sm:inline">Nueva orden</span>
            <span className="sr-only sm:hidden">Nueva orden</span>
          </Link>
        </div>
      </header>

      <StatusTabs view={view} counts={counts} query={query} />

      <Suspense key={query + currentPage + view} fallback={<PurchasesTableSkeleton />}>
        <OrdenesTable query={query} currentPage={currentPage} view={view} today={localDay(new Date())} />
      </Suspense>

      {totalPages > 1 && (
        <div className="flex w-full flex-none justify-center">
          <Pagination totalPages={totalPages} />
        </div>
      )}
    </div>
  );
}
