import { fetchCurrentUser, fetchSheetById } from "@/app/lib/data";
import SheetCard from "@/app/ui/laminas/sheet-card";
import Link from "next/link";

export const metadata = { title: "Rollo" };

// Página propia de un rollo: la misma ficha de la lista.
export default async function Page(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const [sheet, user] = await Promise.all([fetchSheetById(params.id), fetchCurrentUser()]);
  const canEdit = user?.role === "admin" || user?.role === "planner";
  return (
    <div className="mx-auto flex max-w-[760px] flex-col gap-4">
      <p className="text-[13px] text-ink-muted">
        <Link href="/dashboard/laminas" className="font-semibold text-primary hover:underline">
          Láminas
        </Link>{" "}
        / Rollo {sheet.roll_width} cm
      </p>
      <SheetCard sheet={sheet} canEdit={canEdit} />
    </div>
  );
}
