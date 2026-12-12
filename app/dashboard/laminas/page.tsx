import { fetchSheetsPages } from "@/app/lib/data";
import Breadcrumbs from "@/app/ui/breadcrumbs";
import Pagination from "@/app/ui/pagination";
import { CreateSheet } from "@/app/ui/laminas/buttons";
import LaminasTable from "@/app/ui/laminas/table";
import Search from "@/app/ui/search";
import { SheetsTableSkeleton } from "@/app/ui/skeletons";
import { Suspense } from "react";

export default async function Page(props: {
  searchParams?: Promise<{
    query?: string;
    page?: string;
  }>;
}) {
  const searchParams = await props.searchParams;
  const query = searchParams?.query || "";
  const currentPage = Number(searchParams?.page) || 1;
  const totalPages = await fetchSheetsPages(query);

  return (
    <div className="flex flex-col md:h-full md:min-h-0">
      <Breadcrumbs
        breadcrumbs={[
          { href: "/dashboard/laminas", label: "Láminas", active: true },
        ]}
      />
      <div className="mt-4 mb-4 flex flex-none items-center justify-between gap-2 md:mt-8">
        <Search placeholder="Buscar láminas..." />
        <CreateSheet />
      </div>
      <Suspense key={query + currentPage} fallback={<SheetsTableSkeleton />}>
        <LaminasTable query={query} currentPage={currentPage} />
      </Suspense>
      <div className="mt-4 flex w-full flex-none justify-center">
        <Pagination totalPages={totalPages} />
      </div>
    </div>
  );
}
