import {
  fetchBackorders,
  fetchMonthlyInvoice,
  fetchMonthlyKilograms,
  fetchProgram,
} from "@/app/lib/data";
import { isoWeek } from "@/app/lib/utils";
import { buttonClasses } from "@/app/ui/button";
import ActionCards from "@/app/ui/dashboard/action-cards";
import Backorders from "@/app/ui/dashboard/backorders";
import MonthNumbers from "@/app/ui/dashboard/month-numbers";
import TodayRuns from "@/app/ui/dashboard/today-runs";
import Link from "next/link";

export const metadata = { title: "Inicio" };

// Inicio · propuesta B "Hoy en planta": primero lo que hay que atender,
// luego lo que corre hoy en la corrugadora y, a un lado, los números del mes.
export default async function Page() {
  const now = new Date();
  const { year, week } = isoWeek(now);
  const [monthlyInvoice, backorders, monthlyKilograms, program] = await Promise.all([
    fetchMonthlyInvoice(),
    fetchBackorders(),
    fetchMonthlyKilograms(),
    fetchProgram(year, week),
  ]);

  const today = new Intl.DateTimeFormat("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(now);
  const monthName = new Intl.DateTimeFormat("es-MX", { month: "long" }).format(now);
  const hasRuns = program.id !== null && program.summary.runs > 0;

  return (
    <div className="mx-auto flex max-w-[1160px] flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.08em] text-accent-ink">
            {today} · Semana {week}
          </p>
          <h1 className="font-display text-[28px] font-bold leading-[34px] text-primary">
            Hoy en planta
          </h1>
        </div>
        <Link href="/dashboard/ordenes/crear-orden" className={buttonClasses("secondary")}>
          Nueva orden
        </Link>
      </header>

      <ActionCards
        backorders={backorders.length}
        refileToAuthorize={program.summary.authorized_refile_runs}
        unassigned={program.unassigned.length}
      />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
        <TodayRuns program={program} now={now} />
        <div className="flex flex-col gap-4">
          <MonthNumbers
            monthName={monthName}
            invoice={monthlyInvoice}
            kilograms={monthlyKilograms}
            week={week}
            refilePct={hasRuns ? program.summary.average_refile_pct : null}
          />
          <Backorders backorders={backorders} />
        </div>
      </div>
    </div>
  );
}
