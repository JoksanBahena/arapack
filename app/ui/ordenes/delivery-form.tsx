"use client";
import { createShipping } from "@/app/lib/actions";
import { Toast } from "@/app/lib/alerts";
import { errorOf } from "@/app/lib/forms";
import { formatNumber } from "@/app/lib/utils";
import { createShippingSchema } from "@/app/lib/zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDaysIcon, HashtagIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "../button";
import TextArea from "../text-area";
import TextInput from "../text-input";

// Órdenes · registrar un envío (se muestra dentro del modal "Registrar envío").
export default function DeliveryForm({
  missing_quantity,
  arapack_lot,
  onDone,
}: {
  missing_quantity: number;
  arapack_lot: string;
  onDone: () => void;
}) {
  const router = useRouter();

  const form = useForm<z.infer<typeof createShippingSchema>>({
    resolver: zodResolver(createShippingSchema),
    defaultValues: {
      initial_shipping_date: new Date().toISOString().split("T")[0],
      quantity: missing_quantity,
      comment: "",
    },
  });

  const handleSubmit = async (values: z.infer<typeof createShippingSchema>) => {
    const response = await createShipping(values, arapack_lot);

    if (response.status === 200) {
      form.reset();
      onDone();
      router.refresh();
      Toast.fire({ icon: "success", title: "Envío registrado" });
    } else {
      Toast.fire({ icon: "error", title: errorOf(response, "Error al registrar el envío") });
    }
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)}>
      <TextInput
        label="Fecha de envío"
        type="date"
        {...form.register("initial_shipping_date")}
        error={form.formState.errors.initial_shipping_date?.message}
        iconLeft={<CalendarDaysIcon className="h-5 w-5" />}
      />
      <TextInput
        label="Cantidad"
        type="number"
        {...form.register("quantity", { valueAsNumber: true })}
        min={1}
        max={Math.ceil(missing_quantity * 1.1)}
        hint={`Faltan ${formatNumber(missing_quantity)} pzas (se permite hasta 10 % más).`}
        error={form.formState.errors.quantity?.message}
        iconLeft={<HashtagIcon className="h-5 w-5" />}
        iconRight={<span className="text-sm">pzas</span>}
      />
      <TextArea
        label="Comentario"
        optional
        {...form.register("comment")}
        error={form.formState.errors.comment?.message}
      />
      <div className="mt-5 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit" disabled={form.formState.isSubmitting}>
          Registrar envío
        </Button>
      </div>
    </form>
  );
}
