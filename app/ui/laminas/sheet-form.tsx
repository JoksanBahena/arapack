"use client";

import { createSheet, editSheet, previewSheetFits } from "@/app/lib/actions";
import { Toast } from "@/app/lib/alerts";
import type { SheetFit, SheetsTable } from "@/app/lib/definitions";
import { errorOf } from "@/app/lib/forms";
import { sheetFormSchema, type SheetFormValues } from "@/app/lib/zod";
import { Button, buttonClasses } from "@/app/ui/button";
import TextInput from "@/app/ui/text-input";
import { zodResolver } from "@hookform/resolvers/zod";
import { XMarkIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import FitBars from "./fit-bars";

const num = (v: unknown) => (typeof v === "number" && !Number.isNaN(v) ? v : 0);

function Card({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-surface-raised px-5 pb-2 pt-[18px]">
      <h2 className="mb-3 font-display text-base font-bold">
        {title} {sub && <span className="font-sans text-[13px] font-normal text-ink-muted">{sub}</span>}
      </h2>
      {children}
    </section>
  );
}

// Láminas · formulario para crear, editar o duplicar un rollo. A la derecha se ve al momento
// qué cajas caben con ese ancho y ECT, calculado en el servidor con la regla del programa.
export default function SheetForm({
  sheet,
  copyFrom,
  ectOptions,
}: {
  /** Rollo a editar. */
  sheet?: SheetsTable;
  /** Rollo del que se copian los datos al duplicar. */
  copyFrom?: SheetsTable;
  /** ECT que existen en cajas y rollos, para elegir con un clic. */
  ectOptions: number[];
}) {
  const router = useRouter();
  const base = sheet ?? copyFrom;
  const form = useForm<SheetFormValues>({
    resolver: zodResolver(sheetFormSchema),
    defaultValues: base
      ? {
          roll_width: base.roll_width,
          speed: base.speed,
          ect: [...base.ect],
          p1: base.p1,
          p2: base.p2,
          p3: base.p3,
          grams: base.grams,
          description: sheet ? (base.description ?? "") : "",
          available_meters: sheet ? base.available_meters : 0,
          boxes: [...base.boxes],
        }
      : { ect: [], description: "", available_meters: 0, boxes: [] },
  });
  const { register, control, setValue, handleSubmit, formState } = form;
  const errors = formState.errors;
  const v = useWatch({ control });
  const ects = v.ect ?? [];
  const boxes = v.boxes ?? [];

  // El gramaje total sigue a la suma de los papeles mientras nadie lo cambie a mano.
  const [gramsTouched, setGramsTouched] = useState(
    !!base && base.grams !== base.p1 + base.p2 + base.p3
  );
  const papers = num(v.p1) + num(v.p2) + num(v.p3);
  useEffect(() => {
    if (!gramsTouched && papers > 0) setValue("grams", papers);
  }, [papers, gramsTouched, setValue]);

  // Vista previa: qué cajas caben. Se pide al servidor medio segundo después de dejar de escribir.
  const width = num(v.roll_width);
  const ectKey = [...ects].sort((a, b) => a - b).join(",");
  const [fits, setFits] = useState<SheetFit[] | null>(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (width <= 0 || width > 400 || !ectKey) {
      setFits(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      const result = await previewSheetFits(width, ectKey.split(",").map(Number));
      if (cancelled) return;
      setFits(result.ok && result.data ? result.data : null);
      setLoading(false);
    }, 500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [width, ectKey]);

  const [newEct, setNewEct] = useState("");
  const toggleEct = (e: number) =>
    setValue("ect", ects.includes(e) ? ects.filter((x) => x !== e) : [...ects, e], {
      shouldValidate: formState.isSubmitted,
      shouldDirty: true,
    });
  const allEcts = [...new Set([...ectOptions, ...ects])].sort((a, b) => a - b);
  const fitSymbols = new Set((fits ?? []).map((f) => f.symbol));

  const onSubmit = async (values: SheetFormValues) => {
    const data = {
      ...values,
      description: values.description.trim(),
      ect: [...values.ect].sort((a, b) => a - b),
    };
    const result = sheet ? await editSheet(data, sheet._id) : await createSheet({ ...data, status: true });
    if (!result.ok) {
      Toast.fire({ icon: "error", title: errorOf(result, "No se pudo guardar el rollo") });
      return;
    }
    const id = sheet?._id ?? (result.data as { _id?: string } | undefined)?._id;
    Toast.fire({ icon: "success", title: sheet ? "Rollo actualizado" : `Rollo ${values.roll_width} cm registrado` });
    router.push(id ? `/dashboard/laminas?rollo=${id}` : "/dashboard/laminas");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid grid-cols-1 items-start gap-4 lg:grid-cols-5">
      <div className="flex flex-col gap-4 lg:col-span-3">
        <Card title="Rollo">
          <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
            <TextInput
              label="Ancho del rollo"
              type="number"
              inputMode="numeric"
              iconRight={<span className="text-sm">cm</span>}
              {...register("roll_width", { valueAsNumber: true })}
              error={errors.roll_width?.message}
            />
            <TextInput
              label="Velocidad"
              type="number"
              inputMode="numeric"
              iconRight={<span className="text-sm">m/min</span>}
              hint="Con tratamiento antihumedad el programa la reduce solo"
              {...register("speed", { valueAsNumber: true })}
              error={errors.speed?.message}
            />
          </div>
          <fieldset className="mb-4">
            <legend className="mb-1.5 text-xs font-semibold text-ink-muted">ECT que puede producir</legend>
            <div className="flex flex-wrap items-center gap-1.5">
              {allEcts.map((e) => (
                <button
                  key={e}
                  type="button"
                  aria-pressed={ects.includes(e)}
                  onClick={() => toggleEct(e)}
                  className={clsx(
                    "h-8 min-w-[44px] rounded-md border px-2.5 text-[13px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                    ects.includes(e)
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-line bg-surface-raised hover:border-border-strong"
                  )}
                >
                  {e}
                </button>
              ))}
              <input
                type="number"
                inputMode="numeric"
                aria-label="Otro ECT"
                placeholder="Otro"
                value={newEct}
                onChange={(e) => setNewEct(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  e.preventDefault();
                  const n = Number(newEct);
                  if (Number.isInteger(n) && n > 0 && n <= 200 && !ects.includes(n)) toggleEct(n);
                  setNewEct("");
                }}
                className="h-8 w-20 rounded-md border border-dashed border-border-strong bg-surface-raised px-2 text-[13px] focus:border-primary focus:ring-2 focus:ring-primary-soft"
              />
            </div>
            {errors.ect?.message && <p className="mt-1 text-sm font-semibold text-danger">{errors.ect.message}</p>}
          </fieldset>
        </Card>

        <Card title="Papeles" sub="gramaje de cada capa">
          <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-3">
            {(
              [
                ["p1", "Liner exterior"],
                ["p2", "Médium"],
                ["p3", "Liner interior"],
              ] as const
            ).map(([key, label]) => (
              <TextInput
                key={key}
                label={label}
                type="number"
                inputMode="numeric"
                iconRight={<span className="text-sm">g/m²</span>}
                {...register(key, { valueAsNumber: true })}
                error={errors[key]?.message}
              />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-3">
            <TextInput
              label="Gramaje total"
              type="number"
              inputMode="decimal"
              iconRight={<span className="text-sm">g/m²</span>}
              hint={gramsTouched ? "Capturado a mano" : "Suma de los papeles; puedes cambiarlo"}
              {...register("grams", { valueAsNumber: true, onChange: () => setGramsTouched(true) })}
              error={errors.grams?.message}
            />
          </div>
        </Card>

        <Card title="Otros datos" sub="opcionales">
          <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
            <TextInput label="Descripción" autoComplete="off" {...register("description")} error={errors.description?.message} />
            <TextInput
              label="Metros en almacén"
              type="number"
              inputMode="numeric"
              iconRight={<span className="text-sm">m</span>}
              hint="Solo informativo; el programa no lo usa"
              {...register("available_meters", { valueAsNumber: true })}
              error={errors.available_meters?.message}
            />
          </div>
          <p className="mb-1.5 text-xs font-semibold text-ink-muted">Cajas preferidas</p>
          <div className="mb-1 flex flex-wrap items-center gap-1.5">
            {boxes.map((b) => (
              <span
                key={b}
                className={clsx(
                  "inline-flex h-8 items-center gap-1 rounded-full pl-3 pr-1 font-mono text-xs font-semibold",
                  fits && !fitSymbols.has(b) ? "bg-warning-soft text-warning" : "bg-primary-soft text-primary-ink"
                )}
                title={fits && !fitSymbols.has(b) ? "Esta caja ya no cabe en el rollo" : undefined}
              >
                {b}
                <button
                  type="button"
                  onClick={() => setValue("boxes", boxes.filter((x) => x !== b), { shouldDirty: true })}
                  className="rounded-full p-1 hover:bg-white/60"
                  aria-label={`Quitar ${b}`}
                >
                  <XMarkIcon className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
            <select
              aria-label="Agregar caja preferida"
              value=""
              disabled={!fits?.length}
              onChange={(e) => {
                if (e.target.value) setValue("boxes", [...boxes, e.target.value], { shouldDirty: true });
              }}
              className="h-8 rounded-full border border-dashed border-border-strong bg-surface-raised pl-3 pr-8 text-[13px] font-semibold text-primary focus:border-primary focus:ring-2 focus:ring-primary-soft disabled:opacity-50"
            >
              <option value="">+ Agregar caja</option>
              {(fits ?? [])
                .filter((f) => !boxes.includes(f.symbol))
                .map((f) => (
                  <option key={f.symbol} value={f.symbol}>
                    {f.symbol} · {f.client}
                  </option>
                ))}
            </select>
          </div>
          <p className="mb-4 text-xs text-ink-muted">
            Si dos rollos empatan en refile, el programa usa este para esas cajas. Solo se pueden elegir cajas que caben.
          </p>
        </Card>
      </div>

      <aside className="flex flex-col gap-3 lg:sticky lg:top-6 lg:col-span-2">
        <section className="flex flex-col gap-3 rounded-lg border border-line bg-surface-raised px-5 py-[18px]">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-accent-ink">
            Cajas que caben{fits ? ` (${fits.length})` : ""}
          </p>
          <div aria-live="polite" className={clsx("transition-opacity", loading && "opacity-50")}>
            {fits ? (
              <FitBars fits={fits} rollWidth={width} />
            ) : (
              <p className="text-[13px] text-ink-muted">Captura el ancho y elige al menos un ECT.</p>
            )}
          </div>
          <Button type="submit" size="lg" disabled={formState.isSubmitting}>
            {formState.isSubmitting ? "Guardando…" : sheet ? "Guardar cambios" : "Guardar rollo"}
          </Button>
          <Link href={sheet ? `/dashboard/laminas?rollo=${sheet._id}` : "/dashboard/laminas"} className={buttonClasses("ghost")}>
            Cancelar
          </Link>
          <p className="text-center text-xs text-ink-muted">
            {sheet
              ? "Los cambios se usan la próxima vez que se genere el programa."
              : "Queda activo: el programa lo usa desde la próxima vez que se genere."}
          </p>
        </section>
      </aside>
    </form>
  );
}
