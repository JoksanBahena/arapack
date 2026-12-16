"use client";

import { setRunStatus } from "@/app/lib/actions";
import { Toast } from "@/app/lib/alerts";
import type { ProductionRun } from "@/app/lib/definitions";
import { errorOf } from "@/app/lib/forms";
import { formatNumber } from "@/app/lib/utils";
import { productionSchema } from "@/app/lib/zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { type Resolver, useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "../button";
import TextArea from "../text-area";
import TextInput from "../text-input";

type Input = z.input<typeof productionSchema>;
type Output = z.output<typeof productionSchema>;

/** La API manda hora de la planta con desfase; el campo solo usa "AAAA-MM-DDTHH:mm". */
const toField = (iso: string | null) => iso?.slice(0, 16) ?? "";

// Corrugadora · captura de lo que realmente salió (dentro del modal "Registrar producción").
// Los campos empiezan vacíos a propósito: si trajeran el plan, se guardaría como si fuera real.
export default function ProductionForm({
  segment,
  onDone,
}: {
  segment: ProductionRun;
  onDone: () => void;
}) {
  const correcting = segment.status === "PRODUCIDA";
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<Input, unknown, Output>({
    // El esquema convierte texto a número; los tipos de zodResolver v4 no distinguen entrada y salida.
    resolver: zodResolver(productionSchema) as unknown as Resolver<Input, unknown, Output>,
    defaultValues: {
      items: segment.processed_boxes.map((box) => ({
        arapack_lot: box.arapack_lot,
        good_quantity: box.good_quantity ?? "",
        scrap_quantity: box.scrap_quantity ?? "",
      })),
      actual_meters: segment.actual_meters ?? "",
      actual_start: toField(segment.actual_start),
      actual_end: toField(segment.actual_end),
      notes: segment.production_notes,
    },
  });

  const onSubmit = async (values: Output) => {
    const result = await setRunStatus(segment.id, "PRODUCIDA", values);
    if (!result.ok) {
      Toast.fire({ icon: "error", title: errorOf(result, "No se pudo guardar la producción") });
      return;
    }
    Toast.fire({ icon: "success", title: correcting ? "Producción corregida" : "Producción registrada" });
    onDone();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {segment.processed_boxes.map((box, i) => (
        <fieldset key={box.arapack_lot} className="mb-1">
          <legend className="mb-2 flex w-full flex-wrap items-baseline justify-between gap-x-3 text-sm">
            <span className="font-semibold">
              {box.symbol} <span className="font-mono text-xs text-ink-muted">{box.arapack_lot}</span>
            </span>
            <button
              type="button"
              onClick={() =>
                setValue(`items.${i}.good_quantity`, box.quantity, { shouldValidate: true, shouldDirty: true })
              }
              className="rounded-sm py-1 text-[13px] font-semibold text-primary-ink underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
            >
              Salió lo planeado ({formatNumber(box.quantity)})
            </button>
          </legend>
          <div className="grid grid-cols-2 gap-3">
            <TextInput
              label="Buenas"
              type="number"
              inputMode="numeric"
              min={0}
              {...register(`items.${i}.good_quantity`)}
              error={errors.items?.[i]?.good_quantity?.message}
            />
            <TextInput
              label="Merma"
              type="number"
              inputMode="numeric"
              min={0}
              {...register(`items.${i}.scrap_quantity`)}
              error={errors.items?.[i]?.scrap_quantity?.message}
            />
          </div>
        </fieldset>
      ))}

      <TextInput
        label="Metros corridos (opcional)"
        type="number"
        inputMode="decimal"
        step="any"
        min={0}
        {...register("actual_meters")}
        hint={`Plan: ${formatNumber(segment.linear_meters)} m`}
        error={errors.actual_meters?.message}
        iconRight={<span className="text-sm">m</span>}
      />
      <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
        <TextInput
          label="Inicio real (opcional)"
          type="datetime-local"
          {...register("actual_start")}
          error={errors.actual_start?.message}
        />
        <TextInput
          label="Término real (opcional)"
          type="datetime-local"
          {...register("actual_end")}
          error={errors.actual_end?.message}
        />
      </div>
      <TextArea
        label="Notas"
        optional
        rows={2}
        maxLength={500}
        {...register("notes")}
        error={errors.notes?.message}
      />

      <div className="mt-5 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {correcting ? "Guardar" : "Registrar"}
        </Button>
      </div>
    </form>
  );
}
