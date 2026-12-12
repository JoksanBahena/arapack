import { fetchCurrentUser, fetchProgram } from "@/app/lib/data";
import { isoWeek, localDay } from "@/app/lib/utils";
import ProgramBoard from "@/app/ui/corrugadora/program-board";
import ProgramHeader from "@/app/ui/corrugadora/program-header";
import ProgramSummary from "@/app/ui/corrugadora/program-summary";

export const metadata = { title: "Programa de corrugadora" };

function parseWeek(params: { year?: string; week?: string }) {
  const current = isoWeek(new Date());
  const year = Number(params.year);
  const week = Number(params.week);
  if (Number.isInteger(year) && Number.isInteger(week) && year >= 2000 && year <= 2100
      && week >= 1 && week <= 53) {
    return { year, week };
  }
  return current;
}

// Corrugadora · B+ "Hoy primero, con detalle": abre en las corridas de hoy, con la tabla
// a la izquierda y el detalle de la corrida elegida a la derecha (panel desde abajo en celular).
export default async function Page(props: {
  searchParams?: Promise<{ year?: string; week?: string }>;
}) {
  const { year, week } = parseWeek((await props.searchParams) ?? {});
  const now = new Date();
  const current = isoWeek(now);
  const [program, user] = await Promise.all([fetchProgram(year, week), fetchCurrentUser()]);
  const canEdit = user?.role === "admin" || user?.role === "planner";

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-5">
      <ProgramHeader
        program={program}
        year={year}
        week={week}
        isCurrentWeek={current.year === year && current.week === week}
        currentWeekHref={`/dashboard/corrugadora?year=${current.year}&week=${current.week}`}
        canEdit={canEdit}
      />
      <ProgramSummary program={program} />
      {/* key: al cambiar de semana el tablero empieza de cero (día y corrida elegidos). */}
      <ProgramBoard key={`${year}-${week}`} program={program} canEdit={canEdit} today={localDay(now)} />
    </div>
  );
}
