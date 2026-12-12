"use client";
import { createShipping } from "@/app/lib/actions";
import { Toast } from "@/app/lib/alerts";
import { errorOf } from "@/app/lib/forms";
import { formatNumber } from "@/app/lib/utils";
import { createShippingSchema } from "@/app/lib/zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarMonthOutlined, NumbersOutlined } from "@mui/icons-material";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "../button";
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
        iconLeft={<CalendarMonthOutlined />}
      />
      <TextInput
        label="Cantidad"
        type="number"
        {...form.register("quantity", { valueAsNumber: true })}
        min={1}
        max={Math.ceil(missing_quantity * 1.1)}
        hint={`Faltan ${formatNumber(missing_quantity)} pzas (se permite hasta 10 % más).`}
        error={form.formState.errors.quantity?.message}
        iconLeft={<NumbersOutlined />}
        iconRight={<span className="text-sm">pzas</span>}
      />
      <label htmlFor="shipping-comment" className="mb-1 block text-sm font-semibold text-ink">
        Comentario <span className="font-normal text-ink-muted">(opcional)</span>
      </label>
      <textarea
        id="shipping-comment"
        {...form.register("comment")}
        className="w-full rounded-lg border border-border-strong bg-surface-raised px-3 py-2 text-sm text-ink focus:border-primary focus:ring-2 focus:ring-primary-soft"
        rows={3}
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
