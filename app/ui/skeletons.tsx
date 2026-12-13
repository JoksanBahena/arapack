import clsx from "clsx";

// Esqueletos de carga con los colores de la guía de estilos.
const shimmer = "animate-pulse rounded bg-surface-sunken";

function Rows({ count, cols }: { count: number; cols: string[] }) {
  return (
    <ul>
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="flex items-center gap-4 border-b border-line px-5 py-4">
          {cols.map((w, j) => (
            <span key={j} className={clsx(shimmer, "h-3.5", w)} />
          ))}
        </li>
      ))}
    </ul>
  );
}

/** Órdenes: misma tarjeta que la lista, con 10 renglones. */
export function PurchasesTableSkeleton() {
  return (
    <section
      className="overflow-hidden rounded-lg border border-line bg-surface-raised md:min-h-0 md:flex-1"
      aria-busy="true"
      aria-label="Cargando órdenes"
    >
      <div className="h-9 border-b border-line bg-surface-sunken" />
      <Rows count={10} cols={["w-24", "w-48 flex-1", "w-16", "w-40", "w-24", "w-20"]} />
    </section>
  );
}

/** Corrugadora: encabezado, resumen y tabla con detalle a un lado. */
export function CorrugadoraSkeletonTable() {
  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-5" aria-busy="true" aria-label="Cargando programa">
      <div className={clsx(shimmer, "h-9 w-72")} />
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="bg-surface-raised px-4 py-3">
            <div className={clsx(shimmer, "h-3 w-16")} />
            <div className={clsx(shimmer, "mt-2 h-5 w-20")} />
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className={clsx(shimmer, "h-12 w-24 rounded-md")} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <section className="overflow-hidden rounded-lg border border-line bg-surface-raised lg:col-span-3">
          <Rows count={8} cols={["w-6", "w-28", "w-10", "w-12", "w-16", "w-12", "w-20"]} />
        </section>
        <div className="h-80 animate-pulse rounded-lg border border-line bg-surface-raised lg:col-span-2" />
      </div>
    </div>
  );
}
