import { fetchBoxBySymbol, fetchCurrentUser } from "@/app/lib/data";
import BoxCard from "@/app/ui/cajas/box-card";
import Link from "next/link";

export async function generateMetadata(props: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await props.params;
  return { title: decodeURIComponent(symbol) };
}

// Página propia de una caja (enlaces desde órdenes u otras pantallas): la misma ficha de la lista.
export default async function Page(props: { params: Promise<{ symbol: string }> }) {
  const params = await props.params;
  const [box, user] = await Promise.all([fetchBoxBySymbol(params.symbol), fetchCurrentUser()]);
  const canEdit = user?.role === "admin" || user?.role === "planner";

  return (
    <div className="mx-auto flex max-w-[760px] flex-col gap-4">
      <p className="text-[13px] text-ink-muted">
        <Link href="/dashboard/cajas" className="font-semibold text-primary hover:underline">
          Cajas
        </Link>{" "}
        / {box.symbol}
      </p>
      <BoxCard box={box} canEdit={canEdit} />
    </div>
  );
}
