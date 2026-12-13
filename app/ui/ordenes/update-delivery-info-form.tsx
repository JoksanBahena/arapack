"use client";
import { updateDeliveryInfo } from "@/app/lib/actions";
import { Toast } from "@/app/lib/alerts";
import { errorOf } from "@/app/lib/forms";
import { updateDeliveryInfoSchema } from "@/app/lib/zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDaysIcon, HashtagIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "../button";
import TextInput from "../text-input";

// Órdenes · cambiar fecha de entrega o cantidad (se muestra dentro de un modal).
export default function UpdateDeliveryInfoForm({
  arapack_lot,
  data,
  onDone,
}: {
  arapack_lot: string;
  data: { estimated_delivery_date: string; quantity: number };
  onDone: () => void;
}) {
  const router = useRouter();

  const form = useForm<z.infer<typeof updateDeliveryInfoSchema>>({
    resolver: zodResolver(updateDeliveryInfoSchema),
    defaultValues: {
      new_delivery_date: data.estimated_delivery_date
        ? new Date(data.estimated_delivery_date).toISOString().split("T")[0]
        : "",
      new_quantity: data.quantity,
    },
  });

  const handleSubmit = async (values: z.infer<typeof updateDeliveryInfoSchema>) => {
    const response = await updateDeliveryInfo(arapack_lot, values);

    if (response.status === 200) {
      onDone();
      router.refresh();
      Toast.fire({ icon: "success", title: "Entrega actualizada" });
    } else {
      Toast.fire({
        icon: "error",
        title: errorOf(response, "Error al actualizar la información de entrega"),
      });
    }
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)}>
      <TextInput
        label="Fecha de entrega"
        type="date"
        {...form.register("new_delivery_date")}
        error={form.formState.errors.new_delivery_date?.message}
        iconLeft={<CalendarDaysIcon className="h-5 w-5" />}
      />
      <TextInput
        label="Cantidad"
        type="number"
        {...form.register("new_quantity", { valueAsNumber: true })}
        min={1}
        hint="No puede ser menor a lo ya producido o enviado. Si la orden está en un programa, quedará marcado para regenerar."
        error={form.formState.errors.new_quantity?.message}
        iconLeft={<HashtagIcon className="h-5 w-5" />}
        iconRight={<span className="text-sm">pzas</span>}
      />
      <div className="mt-5 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit" disabled={form.formState.isSubmitting}>
          Guardar cambios
        </Button>
      </div>
    </form>
  );
}
