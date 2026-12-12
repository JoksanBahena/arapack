import { fetchAllBoxes } from "@/app/lib/data";
import BoxForm from "@/app/ui/cajas/box-form";
import Link from "next/link";

export const metadata = { title: "Nueva caja" };

export default async function Page() {
  const boxes = await fetchAllBoxes();
  const clients = [...new Set(boxes.map((b) => b.client))].sort();
  const types = [...new Set(boxes.map((b) => b.type))].sort();

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-4">
      <header>
        <p className="text-[13px] text-ink-muted">
          <Link href="/dashboard/cajas" className="font-semibold text-primary hover:underline">
            Cajas
          </Link>{" "}
          / Nueva
        </p>
        <h1 className="mt-1 font-display text-[28px] font-bold leading-[34px] text-primary">Nueva caja</h1>
      </header>
      <BoxForm clients={clients} types={types} />
    </div>
  );
}
