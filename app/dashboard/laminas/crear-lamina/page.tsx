import { fetchAllBoxes, fetchAllSheets, fetchSheetOrNull } from "@/app/lib/data";
import SheetForm from "@/app/ui/laminas/sheet-form";
import Link from "next/link";

export const metadata = { title: "Nuevo rollo" };

export default async function Page(props: { searchParams?: Promise<{ desde?: string }> }) {
  const from = (await props.searchParams)?.desde;
  const [boxes, sheets, copyFrom] = await Promise.all([
    fetchAllBoxes(),
    fetchAllSheets(),
    from ? fetchSheetOrNull(from) : Promise.resolve(null),
  ]);
  const ectOptions = [...new Set([...boxes.map((b) => b.ect), ...sheets.flatMap((s) => s.ect)])].sort((a, b) => a - b);

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-4">
      <header>
        <p className="text-[13px] text-ink-muted">
          <Link href="/dashboard/laminas" className="font-semibold text-primary hover:underline">
            Láminas
          </Link>{" "}
          / Nuevo rollo
        </p>
        <h1 className="mt-1 font-display text-[28px] font-bold leading-[34px] text-primary">
          {copyFrom ? `Nuevo rollo (copia de ${copyFrom.roll_width} cm)` : "Nuevo rollo"}
        </h1>
      </header>
      <SheetForm copyFrom={copyFrom ?? undefined} ectOptions={ectOptions} />
    </div>
  );
}
