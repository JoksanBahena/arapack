import { fetchAllBoxes, fetchBoxBySymbol } from "@/app/lib/data";
import BoxForm from "@/app/ui/cajas/box-form";
import Link from "next/link";

export const metadata = { title: "Editar caja" };

export default async function Page(props: { params: Promise<{ symbol: string }> }) {
  const params = await props.params;
  const [box, boxes] = await Promise.all([fetchBoxBySymbol(params.symbol), fetchAllBoxes()]);
  const clients = [...new Set(boxes.map((b) => b.client))].sort();
  const types = [...new Set(boxes.map((b) => b.type))].sort();

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-4">
      <header>
        <p className="text-[13px] text-ink-muted">
          <Link href="/dashboard/cajas" className="font-semibold text-primary hover:underline">
            Cajas
          </Link>{" "}
          /{" "}
          <Link href={`/dashboard/cajas?caja=${encodeURIComponent(box.symbol)}`} className="font-semibold text-primary hover:underline">
            {box.symbol}
          </Link>{" "}
          / Editar
        </p>
        <h1 className="mt-1 font-display text-[28px] font-bold leading-[34px] text-primary">Editar {box.symbol}</h1>
      </header>
      <BoxForm box={box} clients={clients} types={types} />
    </div>
  );
}
