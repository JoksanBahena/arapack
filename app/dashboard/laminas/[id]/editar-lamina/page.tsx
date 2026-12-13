import { fetchAllBoxes, fetchAllSheets, fetchSheetById } from "@/app/lib/data";
import SheetForm from "@/app/ui/laminas/sheet-form";
import Link from "next/link";

export const metadata = { title: "Editar rollo" };

export default async function Page(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const [sheet, boxes, sheets] = await Promise.all([fetchSheetById(params.id), fetchAllBoxes(), fetchAllSheets()]);
  const ectOptions = [...new Set([...boxes.map((b) => b.ect), ...sheets.flatMap((s) => s.ect)])].sort((a, b) => a - b);

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-4">
      <header>
        <p className="text-[13px] text-ink-muted">
          <Link href="/dashboard/laminas" className="font-semibold text-primary hover:underline">
            Láminas
          </Link>{" "}
          /{" "}
          <Link href={`/dashboard/laminas?rollo=${sheet._id}`} className="font-semibold text-primary hover:underline">
            Rollo {sheet.roll_width} cm
          </Link>{" "}
          / Editar
        </p>
        <h1 className="mt-1 font-display text-[28px] font-bold leading-[34px] text-primary">Editar rollo {sheet.roll_width} cm</h1>
      </header>
      <SheetForm sheet={sheet} ectOptions={ectOptions} />
    </div>
  );
}
