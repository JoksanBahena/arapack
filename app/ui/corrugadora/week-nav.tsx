import { isoWeek, mondayOfIsoWeek, shiftWeek } from "@/app/lib/utils";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

function href(year: number, week: number) {
  return `/dashboard/corrugadora?year=${year}&week=${week}`;
}

function range(year: number, week: number) {
  const monday = mondayOfIsoWeek(year, week);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const fmt = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short" });
  return `${fmt.format(monday)} – ${fmt.format(sunday)} ${sunday.getFullYear()}`;
}

export default function WeekNav({ year, week }: { year: number; week: number }) {
  const prev = shiftWeek(year, week, -1);
  const next = shiftWeek(year, week, 1);
  const current = isoWeek(new Date());
  const isCurrent = current.year === year && current.week === week;

  return (
    <div className="flex flex-wrap items-center gap-3 print:hidden">
      <Link
        href={href(prev.year, prev.week)}
        className="rounded-md border border-gray-200 p-2 hover:bg-gray-100"
        aria-label="Semana anterior"
      >
        <ChevronLeftIcon className="h-5 w-5" />
      </Link>
      <div className="min-w-56 text-center">
        <p className="text-lg font-semibold">
          Semana {week} · {year}
        </p>
        <p className="text-sm text-gray-500">{range(year, week)}</p>
      </div>
      <Link
        href={href(next.year, next.week)}
        className="rounded-md border border-gray-200 p-2 hover:bg-gray-100"
        aria-label="Semana siguiente"
      >
        <ChevronRightIcon className="h-5 w-5" />
      </Link>
      {!isCurrent && (
        <Link
          href={href(current.year, current.week)}
          className="text-sm text-blue-600 hover:underline"
        >
          Ir a esta semana
        </Link>
      )}
    </div>
  );
}
