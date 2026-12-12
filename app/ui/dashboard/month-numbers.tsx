import { formatCurrency, formatNumber } from "@/app/lib/utils";
import clsx from "clsx";

// Inicio · números del mes: se consultan, pero no son lo primero que se atiende.
export default function MonthNumbers({
  monthName,
  invoice,
  kilograms,
  week,
  refilePct,
}: {
  monthName: string;
  invoice: number;
  kilograms: number;
  week: number;
  refilePct: number | null;
}) {
  const rows = [
    { label: "Facturación", value: formatCurrency(invoice) },
    { label: "Kilos producidos", value: `${formatNumber(kilograms)} kg` },
    {
      label: `Refile semana ${week}`,
      value: refilePct === null ? "—" : `${refilePct.toFixed(1)} %`,
      good: refilePct !== null && refilePct <= 5,
    },
  ];
  return (
    <section className="rounded-lg border border-line bg-surface-raised px-6 py-5">
      <h2 className="mb-3.5 font-display text-base font-bold first-letter:uppercase">
        {monthName} en números
      </h2>
      <dl className="flex flex-col">
        {rows.map((row, i) => (
          <div
            key={row.label}
            className={clsx(
              "flex items-baseline justify-between gap-2",
              i > 0 && "mt-3.5 border-t border-line pt-3.5"
            )}
          >
            <dt className="text-[13px] text-ink-muted">{row.label}</dt>
            <dd className={clsx("font-display text-xl font-semibold", row.good && "text-success")}>
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
