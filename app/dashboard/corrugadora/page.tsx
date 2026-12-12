import { fetchCurrentUser, fetchProgram } from "@/app/lib/data";
import { isoWeek } from "@/app/lib/utils";
import Breadcrumbs from "@/app/ui/breadcrumbs";
import ProgramBoard from "@/app/ui/corrugadora/program-board";
import ProgramSummary from "@/app/ui/corrugadora/program-summary";
import ProgramToolbar from "@/app/ui/corrugadora/program-toolbar";
import WeekNav from "@/app/ui/corrugadora/week-nav";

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

async function ProgramContent({ year, week }: { year: number; week: number }) {
  const [program, user] = await Promise.all([fetchProgram(year, week), fetchCurrentUser()]);
  const canEdit = user?.role === "admin" || user?.role === "planner";

  return (
    <>
      <ProgramToolbar program={program} canEdit={canEdit} />
      <ProgramSummary program={program} />
      <ProgramBoard program={program} canEdit={canEdit} />
    </>
  );
}

export default async function Page(props: {
  searchParams?: Promise<{ year?: string; week?: string }>;
}) {
  const { year, week } = parseWeek((await props.searchParams) ?? {});

  return (
    <div className="space-y-6">
      <Breadcrumbs
        breadcrumbs={[{ href: "/dashboard/corrugadora", label: "Programa de corrugadora", active: true }]}
      />
      <WeekNav year={year} week={week} />
      <ProgramContent year={year} week={week} />
    </div>
  );
}
