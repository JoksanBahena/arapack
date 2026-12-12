"use client";

import { createBox, editBox } from "@/app/lib/actions";
import { Toast } from "@/app/lib/alerts";
import { tintas } from "@/app/lib/constants";
import type { BoxesTable } from "@/app/lib/definitions";
import { boxToFormData, errorOf } from "@/app/lib/forms";
import { boxFormSchema, type BoxFormValues } from "@/app/lib/zod";
import { Button, buttonClasses } from "@/app/ui/button";
import TextInput from "@/app/ui/text-input";
import { zodResolver } from "@hookform/resolvers/zod";
import { XMarkIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId } from "react";
import { useForm, useWatch } from "react-hook-form";
import { boxInks, inkColor } from "./box-status";
import SheetDrawing from "./sheet-drawing";

const FLUTES = ["A", "B", "C", "E", "F"];
const LINERS = [
  { value: "KRAFT", label: "Kraft" },
  { value: "BLANCO", label: "Blanco" },
];
/** Diferencia aceptada entre la suma de los rayados y el ancho de la lámina. */
const CREASE_TOLERANCE = 0.5;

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

/** Botones de opción única (flauta, liner): más rápidos que una lista desplegable. */
function Segmented({
  label,
  options,
  value,
  onChange,
  error,
}: {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  const id = useId();
  return (
    <div className="mb-4">
      <p id={id} className="mb-1.5 text-xs font-semibold text-ink-muted">
        {label}
      </p>
      <div role="radiogroup" aria-labelledby={id} className="inline-flex overflow-hidden rounded-lg border border-border-strong">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={clsx(
              "min-w-[44px] border-l border-border-strong px-3.5 py-2 text-sm font-semibold first:border-l-0 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
              value === o.value ? "bg-primary text-primary-foreground" : "bg-surface-raised hover:bg-surface-sunken"
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
      {error && <p className="mt-1 text-sm font-semibold text-danger">{error}</p>}
    </div>
  );
}

// Cajas · formulario para crear o editar una caja. El dibujo de la lámina se actualiza mientras
// se captura y avisa si los rayados no suman el ancho.
export default function BoxForm({
  box,
  clients,
  types,
}: {
  /** Si viene, se edita esa caja; si no, se crea una nueva. */
  box?: BoxesTable;
  clients: string[];
  types: string[];
}) {
  const router = useRouter();
  const ids = useId();
  const editing = !!box;
  const form = useForm<BoxFormValues>({
    resolver: zodResolver(boxFormSchema),
    defaultValues: box
      ? {
          client: box.client,
          symbol: box.symbol,
          type: box.type,
          length: box.length,
          width: box.width,
          weight: box.weight ?? (undefined as unknown as number),
          r1: box.creases?.r1 ?? undefined,
          r2: box.creases?.r2 ?? undefined,
          r3: box.creases?.r3 ?? undefined,
          flute: box.flute,
          liner: box.liner,
          ect: box.ect,
          treatment: box.treatment,
          inks: boxInks(box.inks),
        }
      : {
          client: "",
          symbol: "",
          type: types.includes("CRR") ? "CRR" : "",
          flute: "C",
          liner: "KRAFT",
          treatment: false,
          inks: [],
        },
  });
  const { register, control, setValue, handleSubmit, formState } = form;
  const errors = formState.errors;
  const v = useWatch({ control });

  const creases = [v.r1, v.r2, v.r3];
  const filled = creases.filter((c) => num(c) > 0);
  const creaseSum = Math.round(filled.reduce((a: number, c) => a + num(c), 0) * 10) / 10;
  const width = num(v.width);
  const creaseOk = filled.length === 0 || width === 0 || Math.abs(creaseSum - width) <= CREASE_TOLERANCE;
  const inks = v.inks ?? [];

  const onSubmit = async (values: BoxFormValues) => {
    const data = boxToFormData(
      {
        symbol: values.symbol,
        ect: values.ect,
        liner: values.liner,
        width: values.width,
        length: values.length,
        flute: values.flute,
        treatment: values.treatment,
        client: values.client.trim(),
        // Una caja nueva queda pendiente hasta que alguien la aprueba; al editar se conserva.
        status: box?.status ?? "PENDING",
        type: values.type.trim(),
        weight: values.weight,
        creases: { r1: values.r1 ?? null, r2: values.r2 ?? null, r3: values.r3 ?? null },
        inks: {
          gcmi_1: values.inks[0] ?? "",
          gcmi_2: values.inks[1] ?? "",
          gcmi_3: values.inks[2] ?? "",
          gcmi_4: values.inks[3] ?? "",
        },
        pdf_link: values.pdf?.[0] ? [values.pdf[0]] : [],
      },
      editing ? "pdf_file" : "file"
    );
    const result = editing ? await editBox(data, box._id) : await createBox(data);
    if (!result.ok) {
      if (result.status === 409) form.setError("symbol", { message: result.error });
      Toast.fire({ icon: "error", title: errorOf(result, "No se pudo guardar la caja") });
      return;
    }
    const symbol = values.symbol.trim();
    Toast.fire({ icon: "success", title: editing ? `${symbol} actualizada` : `${symbol} registrada` });
    router.push(`/dashboard/cajas?caja=${encodeURIComponent(symbol)}`);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid grid-cols-1 items-start gap-4 lg:grid-cols-5">
      <div className="flex flex-col gap-4 lg:col-span-3">
        <Card title="Identificación">
          <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-3">
            <TextInput
              label="Cliente"
              list={`${ids}-clients`}
              autoComplete="off"
              hint="Elige uno existente o escribe uno nuevo"
              {...register("client")}
              error={errors.client?.message}
            />
            <TextInput
              label="Símbolo"
              autoComplete="off"
              hint="Único; así se verá en las órdenes"
              {...register("symbol")}
              error={errors.symbol?.message}
            />
            <TextInput label="Tipo" list={`${ids}-types`} autoComplete="off" {...register("type")} error={errors.type?.message} />
            <datalist id={`${ids}-clients`}>
              {clients.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            <datalist id={`${ids}-types`}>
              {types.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </div>
        </Card>

        <Card title="Lámina y rayados">
          <div className="grid grid-cols-2 gap-x-3 sm:grid-cols-4">
            <TextInput label="Largo" type="number" inputMode="decimal" step="0.1" iconRight={<span className="text-sm">cm</span>} {...register("length", { valueAsNumber: true })} error={errors.length?.message} />
            <TextInput label="Ancho" type="number" inputMode="decimal" step="0.1" iconRight={<span className="text-sm">cm</span>} {...register("width", { valueAsNumber: true })} error={errors.width?.message} />
            <TextInput label="Peso por pieza" type="number" inputMode="decimal" step="0.001" iconRight={<span className="text-sm">kg</span>} {...register("weight", { valueAsNumber: true })} error={errors.weight?.message} />
            <span className="hidden sm:block" />
            {(["r1", "r2", "r3"] as const).map((key, i) => (
              <TextInput
                key={key}
                label={`Rayado ${i + 1}`}
                type="number"
                inputMode="decimal"
                step="0.1"
                iconRight={<span className="text-sm">cm</span>}
                {...register(key, { valueAsNumber: true })}
                error={errors[key]?.message}
              />
            ))}
            <p
              aria-live="polite"
              className={clsx(
                "mb-4 self-center rounded-md px-2.5 py-1.5 text-xs font-semibold",
                filled.length === 0
                  ? "bg-surface-sunken text-ink-muted"
                  : creaseOk
                    ? "bg-success-soft text-success"
                    : "bg-warning-soft text-warning"
              )}
            >
              {filled.length === 0
                ? "Sin rayados"
                : creaseOk
                  ? `✓ Suman ${creaseSum} cm`
                  : `Suman ${creaseSum} cm y el ancho es ${width}: revisa`}
            </p>
          </div>
        </Card>

        <Card title="Material">
          <div className="flex flex-wrap items-start gap-x-6">
            <Segmented
              label="Flauta"
              options={FLUTES.map((f) => ({ value: f, label: f }))}
              value={v.flute ?? ""}
              onChange={(f) => setValue("flute", f, { shouldValidate: formState.isSubmitted, shouldDirty: true })}
              error={errors.flute?.message}
            />
            <Segmented
              label="Liner"
              options={LINERS}
              value={v.liner ?? ""}
              onChange={(l) => setValue("liner", l, { shouldValidate: formState.isSubmitted, shouldDirty: true })}
              error={errors.liner?.message}
            />
            <TextInput label="ECT" type="number" inputMode="numeric" className="w-28" {...register("ect", { valueAsNumber: true })} error={errors.ect?.message} />
            <label className="mb-4 flex h-[52px] items-center gap-2 text-sm">
              <input type="checkbox" className="h-4 w-4 rounded border-border-strong text-primary focus:ring-focus" {...register("treatment")} />
              Con tratamiento
            </label>
          </div>
        </Card>

        <Card title="Tintas" sub="hasta 4 · sin tintas = caja lisa">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {inks.map((ink, i) => (
              <span key={ink} className="inline-flex h-9 items-center gap-2 rounded-full border border-line pl-3 pr-1 text-sm">
                <span className="h-3.5 w-3.5 rounded-full border border-black/15" style={{ background: inkColor(ink) }} aria-hidden="true" />
                {ink}
                <button
                  type="button"
                  onClick={() => setValue("inks", inks.filter((_, j) => j !== i), { shouldDirty: true })}
                  className="rounded-full p-1 text-danger hover:bg-danger-soft"
                  aria-label={`Quitar ${ink}`}
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </span>
            ))}
            {inks.length < 4 && (
              <select
                aria-label="Agregar tinta"
                value=""
                onChange={(e) => {
                  if (e.target.value) setValue("inks", [...inks, e.target.value], { shouldDirty: true });
                }}
                className="h-9 rounded-full border border-dashed border-border-strong bg-surface-raised pl-3 pr-8 text-sm font-semibold text-primary focus:border-primary focus:ring-2 focus:ring-primary-soft"
              >
                <option value="">+ Agregar tinta</option>
                {tintas
                  .filter((t) => !inks.includes(t.value))
                  .map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
              </select>
            )}
          </div>
        </Card>

        <Card title="Ficha del cliente (PDF)" sub={box?.pdf_link ? "ya tiene una; sube otra solo si quieres reemplazarla" : "opcional"}>
          <label
            htmlFor={`${ids}-pdf`}
            className="mb-4 flex min-h-[84px] cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-[1.5px] border-dashed border-border-strong px-4 text-center text-sm text-ink-muted hover:bg-surface"
          >
            {v.pdf?.[0] ? (
              <span className="font-semibold text-ink">{v.pdf[0].name}</span>
            ) : (
              <span>
                Arrastra el PDF aquí o <span className="font-semibold text-primary underline">elige un archivo</span>
              </span>
            )}
            <input id={`${ids}-pdf`} type="file" accept="application/pdf" className="sr-only" {...register("pdf")} />
          </label>
          {errors.pdf?.message && <p className="-mt-3 mb-3 text-sm font-semibold text-danger">{errors.pdf.message}</p>}
        </Card>
      </div>

      <aside className="flex flex-col gap-3 lg:sticky lg:top-6 lg:col-span-2">
        <section className="flex flex-col gap-3 rounded-lg border border-line bg-surface-raised px-5 py-[18px]">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-accent-ink">Así queda la lámina</p>
          <SheetDrawing length={num(v.length)} width={width} creases={creases.map(num)} />
          <dl className="text-[13px]">
            <div className="flex justify-between gap-3 border-t border-line py-[7px]">
              <dt className="text-ink-muted">Material</dt>
              <dd className="font-semibold">
                {[v.flute, LINERS.find((l) => l.value === v.liner)?.label, num(v.ect) ? `ECT ${v.ect}` : null]
                  .filter(Boolean)
                  .join(" · ") || "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-line py-[7px]">
              <dt className="text-ink-muted">Tintas</dt>
              <dd className="font-semibold">{inks.length || "Lisa"}</dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-line py-[7px]">
              <dt className="text-ink-muted">Estado al guardar</dt>
              <dd className="font-semibold">{editing ? "Sin cambio" : "Pendiente de aprobar"}</dd>
            </div>
          </dl>
          <Button type="submit" size="lg" disabled={formState.isSubmitting}>
            {formState.isSubmitting ? "Guardando…" : editing ? "Guardar cambios" : "Guardar caja"}
          </Button>
          <Link
            href={box ? `/dashboard/cajas?caja=${encodeURIComponent(box.symbol)}` : "/dashboard/cajas"}
            className={buttonClasses("ghost")}
          >
            Cancelar
          </Link>
          <p className="text-center text-xs text-ink-muted">
            {!creaseOk
              ? `Se puede guardar, pero revisa los rayados (tolerancia ±${CREASE_TOLERANCE} cm).`
              : editing
                ? "En qué rollos se puede correr se revisa al guardar."
                : "Queda Pendiente hasta que alguien la apruebe desde su ficha."}
          </p>
        </section>
      </aside>
    </form>
  );
}
