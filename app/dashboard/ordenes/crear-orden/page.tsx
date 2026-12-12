import { fetchAllBoxes, fetchOrderDefaults } from "@/app/lib/data";
import { localDay } from "@/app/lib/utils";
import type { BoxOption } from "@/app/ui/ordenes/box-picker";
import NewOrderForm from "@/app/ui/ordenes/new-order-form";
import Link from "next/link";

export const metadata = { title: "Nueva orden" };

// Nueva orden · A+ : formulario por bloques con resumen (A), buscador de cajas con su última
// orden y lámina compatible (B) y varias cajas por orden de compra (C).
export default async function Page(props: { searchParams?: Promise<{ caja?: string }> }) {
  const initialSymbol = (await props.searchParams)?.caja;
  const [boxes, defaults] = await Promise.all([fetchAllBoxes(), fetchOrderDefaults()]);
  // Al navegador solo va lo que necesita el buscador (no PDFs ni medidas).
  const options: BoxOption[] = boxes
    .filter((b) => b.status !== "OBSOLETE")
    .map((b) => ({
      symbol: b.symbol,
      client: b.client,
      type: b.type,
      flute: b.flute,
      liner: b.liner,
      ect: b.ect,
      inks: Object.values(b.inks ?? {}).filter(Boolean).length,
    }));

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-[18px]">
      <header>
        <p className="text-[13px] text-ink-muted">
          <Link href="/dashboard/ordenes" className="font-semibold text-primary hover:underline">
            Órdenes
          </Link>{" "}
          / Nueva
        </p>
        <h1 className="mt-1 font-display text-[28px] font-bold leading-[34px] text-primary">Nueva orden</h1>
      </header>
      <NewOrderForm
        boxes={options}
        nextLot={defaults.next_lot}
        today={localDay(new Date())}
        initialSymbol={initialSymbol}
      />
    </div>
  );
}
