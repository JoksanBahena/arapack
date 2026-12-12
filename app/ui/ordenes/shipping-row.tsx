"use client";
import { completeShipping } from "@/app/lib/actions";
import { showConfirmDialog, Toast } from "@/app/lib/alerts";
import type { Shipping } from "@/app/lib/definitions";
import { errorOf } from "@/app/lib/forms";
import { formatDateToLocal, formatNumber } from "@/app/lib/utils";
import { Badge } from "@/app/ui/badge";
import { TruckIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/navigation";

// Órdenes · un envío: cuándo salió, cuántas piezas y si el cliente ya lo recibió.
export default function ShippingRow({
  shipping,
  index_list,
  arapack_lot,
  canEdit,
}: {
  shipping: Shipping;
  index_list: number;
  arapack_lot: string;
  canEdit: boolean;
}) {
  const router = useRouter();
  const handleClick = () =>
    showConfirmDialog(
      "¿Marcar este envío como entregado?",
      "Confirma que el cliente ya recibió las piezas. No se puede deshacer.",
      "Marcar entregado",
      "Cancelar",
      async () => {
        const response = await completeShipping(arapack_lot, index_list);
        if (response.status === 200) {
          router.refresh();
          Toast.fire({ icon: "success", title: "Envío marcado como entregado" });
        } else {
          Toast.fire({
            icon: "error",
            title: errorOf(response, "Error al marcar el envío como entregado"),
          });
        }
      }
    );

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line py-3 text-sm">
      <TruckIcon className="h-5 w-5 flex-none text-ink-muted" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="font-semibold">{formatNumber(shipping.quantity)} pzas</span>
        <span className="text-ink-muted"> · salió el {formatDateToLocal(shipping.initial_shipping_date)}</span>
        {shipping.comment && <span className="block text-[13px] text-ink-muted">{shipping.comment}</span>}
      </span>
      {shipping.finish_shipping_date ? (
        <Badge tone="success">Entregado {formatDateToLocal(shipping.finish_shipping_date)}</Badge>
      ) : canEdit ? (
        <button
          type="button"
          onClick={handleClick}
          className="rounded-md px-2 py-1 text-[13px] font-semibold text-primary underline hover:bg-primary-soft"
        >
          Marcar entregado
        </button>
      ) : (
        <Badge tone="warning">En camino</Badge>
      )}
    </li>
  );
}
