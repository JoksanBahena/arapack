"use client";

import { createPurchase, getOrderLineInfo } from "@/app/lib/actions";
import { confirmDialog, toast } from "@/app/lib/alerts";
import type { Box, OrderLineInfo } from "@/app/lib/definitions";
import { formatCurrency, formatDateToLocal, formatNumber } from "@/app/lib/utils";
import { newOrderSchema, type NewOrderValues } from "@/app/lib/zod";
import { Button, buttonClasses } from "@/app/ui/button";
import SelectField from "@/app/ui/select-field";
import TextArea from "@/app/ui/text-area";
import TextInput from "@/app/ui/text-input";
import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon, XMarkIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { type FieldErrors, useFieldArray, useForm, type UseFormRegister, useWatch } from "react-hook-form";
import BoxPicker, { type BoxOption, boxSpecs } from "./box-picker";
import { daysUntil } from "./order-status";

type LineInfo =
  | { status: "loading"; option: BoxOption }
  | { status: "ready"; option: BoxOption; data: OrderLineInfo }
  | { status: "error"; option: BoxOption };

const emptyLine = (): NewOrderValues["lines"][number] => ({
  symbol: "",
  quantity: undefined as unknown as number,
  estimated_delivery_date: "",
  unit_cost: undefined as unknown as number,
  arapack_lot: "",
  repetition_new: "REPETICION",
  comments: "",
});

const isNum = (n: unknown): n is number => typeof n === "number" && !Number.isNaN(n);

function Chip({ tone = "neutral", children }: { tone?: "neutral" | "success" | "danger" | "warning"; children: React.ReactNode }) {
  return (
    <span
      className={clsx(
        "inline-flex min-h-[22px] items-center rounded-sm px-2 text-xs font-semibold",
        tone === "success" && "bg-success-soft text-success",
        tone === "danger" && "bg-danger-soft text-danger",
        tone === "warning" && "bg-warning-soft text-warning",
        tone === "neutral" && "bg-surface-sunken text-ink-muted"
      )}
    >
      {children}
    </span>
  );
}

function StepTitle({ n, title, sub }: { n: number; title: string; sub?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">{n}</span>
      <h2 className="font-display text-base font-bold">{title}</h2>
      {sub && <span className="text-[13px] text-ink-muted">{sub}</span>}
    </div>
  );
}

// Nueva orden (A+): orden de compra del cliente con una o varias cajas; cada caja se registra
// como una orden con su propio lote. Resumen con totales fijo a la derecha (abajo en celular).
export default function NewOrderForm({
  boxes,
  nextLot,
  today,
  initialSymbol,
}: {
  boxes: BoxOption[];
  nextLot: string | null;
  today: string;
  /** Caja ya elegida al llegar desde su ficha ("Nueva orden con esta caja"). */
  initialSymbol?: string;
}) {
  const router = useRouter();
  const form = useForm<NewOrderValues>({
    resolver: zodResolver(newOrderSchema),
    defaultValues: { order_number: "", receipt_date: today, lines: [emptyLine()] },
  });
  const { control, register, setValue, getValues, handleSubmit, setError, formState } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "lines" });
  const lines = useWatch({ control, name: "lines" });

  // Información de la caja elegida en cada renglón, por id del renglón (no por índice:
  // los índices cambian al quitar renglones).
  const [info, setInfo] = useState<Record<string, LineInfo>>({});
  // Renglones que están eligiendo caja. Uno sin caja elegida siempre muestra el buscador.
  const [picking, setPicking] = useState<Set<string>>(() => new Set());
  const [saving, setSaving] = useState<{ done: number; total: number } | null>(null);
  const fieldsRef = useRef(fields);
  fieldsRef.current = fields;

  const firstClient = fields.map((f) => info[f.id]?.option.client).find(Boolean);

  /** Siguiente lote: el sugerido por el servidor o el mayor de esta orden + 1. */
  const suggestLot = () => {
    const taken = getValues("lines")
      .map((l) => l.arapack_lot.trim())
      .filter((lot) => /^\d+$/.test(lot))
      .map(Number);
    if (!nextLot || !/^\d+$/.test(nextLot)) return "";
    return String(Math.max(Number(nextLot), ...taken.map((n) => n + 1)));
  };

  const pickBox = async (fieldId: string, option: BoxOption) => {
    const index = fieldsRef.current.findIndex((f) => f.id === fieldId);
    if (index < 0) return;
    setValue(`lines.${index}.symbol`, option.symbol, { shouldValidate: formState.isSubmitted });
    if (!getValues(`lines.${index}.arapack_lot`)) setValue(`lines.${index}.arapack_lot`, suggestLot());
    setPicking((prev) => {
      const next = new Set(prev);
      next.delete(fieldId);
      return next;
    });
    setInfo((prev) => ({ ...prev, [fieldId]: { status: "loading", option } }));

    const result = await getOrderLineInfo(option.symbol);
    // Si mientras cargaba cambiaron la caja o quitaron el renglón, se ignora la respuesta.
    const at = fieldsRef.current.findIndex((f) => f.id === fieldId);
    if (at < 0 || getValues(`lines.${at}.symbol`) !== option.symbol) return;
    if (!result.ok || !result.data) {
      setInfo((prev) => ({ ...prev, [fieldId]: { status: "error", option } }));
      return;
    }
    const data = result.data;
    setInfo((prev) => ({ ...prev, [fieldId]: { status: "ready", option, data } }));
    if (!isNum(getValues(`lines.${at}.unit_cost`)) && data.last_order && data.last_order.unit_cost > 0) {
      setValue(`lines.${at}.unit_cost`, data.last_order.unit_cost);
    }
    setValue(`lines.${at}.repetition_new`, data.last_order ? "REPETICION" : "NUEVO");
  };

  // Si se llegó desde la ficha de una caja, el primer renglón empieza con esa caja.
  const preselected = useRef(false);
  useEffect(() => {
    if (preselected.current || !initialSymbol) return;
    preselected.current = true;
    const option = boxes.find((b) => b.symbol === initialSymbol);
    if (option && fieldsRef.current[0]) void pickBox(fieldsRef.current[0].id, option);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeBox = (fieldId: string) =>
    setPicking((prev) => new Set(prev).add(fieldId));

  const addLine = () => {
    append(emptyLine(), { shouldFocus: false });
  };

  // Totales del resumen.
  const rows = fields.map((f, i) => {
    const line = lines?.[i];
    const entry = info[f.id];
    const qty = isNum(line?.quantity) ? line.quantity : 0;
    const price = isNum(line?.unit_cost) ? line.unit_cost : 0;
    const weight = entry?.status === "ready" ? entry.data.box.weight ?? 0 : 0;
    return { id: f.id, symbol: line?.symbol, qty, subtotal: qty * price, kg: qty * weight };
  });
  const subtotal = rows.reduce((s, r) => s + r.subtotal, 0);
  const kg = rows.reduce((s, r) => s + r.kg, 0);
  const n = fields.length;
  const cta = saving
    ? `Registrando ${saving.done + 1} de ${saving.total}…`
    : n === 1
      ? "Registrar orden"
      : `Registrar ${n} órdenes`;

  const onSubmit = async (values: NewOrderValues) => {
    // Todas las fichas deben estar leídas antes de preguntar, para no registrar solo una parte.
    const ready: { line: NewOrderValues["lines"][number]; box: Box }[] = [];
    for (const [i, line] of values.lines.entries()) {
      const entry = info[fields[i].id];
      if (entry?.status !== "ready") {
        setError(`lines.${i}.symbol`, {
          message:
            entry?.status === "loading"
              ? "Todavía se está leyendo la ficha de esta caja; intenta de nuevo"
              : "No se pudo leer la ficha de esta caja; elígela de nuevo",
        });
        return;
      }
      ready.push({ line, box: entry.data.box });
    }

    const total = ready.reduce((sum, { line }) => sum + line.quantity * line.unit_cost, 0) * 1.16;
    const ok = await confirmDialog({
      title: ready.length === 1 ? "¿Registrar esta orden?" : `¿Registrar ${ready.length} órdenes?`,
      text: [
        `Orden de compra ${values.order_number.trim()} · ${ready[0].box.client}`,
        ...ready.map(
          ({ line, box }) =>
            `• Lote ${line.arapack_lot.trim()}: ${formatNumber(line.quantity)} pzas de ${box.symbol}, ` +
            // Mediodía: con solo la fecha, JavaScript la toma en UTC y mostraría el día anterior.
            `entrega ${formatDateToLocal(`${line.estimated_delivery_date}T12:00:00`)}`
        ),
        `Total con IVA: ${formatCurrency(total)}`,
      ].join("\n"),
      confirm: ready.length === 1 ? "Registrar orden" : `Registrar ${ready.length} órdenes`,
      cancel: "Revisar",
    });
    if (!ok) return;

    // Se registran una por una; si una falla, las anteriores ya quedaron y se quitan del formulario.
    let created = 0;
    const lots: string[] = [];
    for (const [i, { line, box }] of ready.entries()) {
      setSaving({ done: i, total: ready.length });
      const result = await createPurchase({
        receipt_date: values.receipt_date,
        order_number: values.order_number.trim(),
        client: box.client,
        symbol: box.symbol,
        repetition_new: line.repetition_new,
        type: box.type,
        flute: box.flute,
        liner: box.liner,
        ect: box.ect,
        number_of_inks: Object.values(box.inks).filter(Boolean).length,
        quantity: line.quantity,
        estimated_delivery_date: line.estimated_delivery_date,
        unit_cost: line.unit_cost,
        arapack_lot: line.arapack_lot.trim(),
        weight: box.weight ?? 0,
        comments: line.comments.trim(),
      });
      if (!result.ok) {
        if (created > 0) remove(Array.from({ length: created }, (_, j) => j));
        const at = i - created;
        setError(
          result.status === 409 ? `lines.${at}.arapack_lot` : `lines.${at}.symbol`,
          { message: result.error }
        );
        toast.error(created
            ? `Se registraron ${created}; ${line.symbol} falló: ${result.error}`
            : result.error);
        setSaving(null);
        return;
      }
      created++;
      lots.push(line.arapack_lot.trim());
    }
    setSaving(null);
    toast.success(created === 1 ? `Orden ${lots[0]} registrada` : `${created} órdenes registradas`);
    router.push(created === 1 ? `/dashboard/ordenes/${encodeURIComponent(lots[0])}` : "/dashboard/ordenes?view=activas");
  };

  const usedSymbols = (lines ?? []).map((l) => l.symbol).filter(Boolean);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="pb-28 lg:pb-0">
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-10">
        <div className="flex flex-col gap-4 lg:col-span-7">
          <section className="rounded-lg border border-line bg-surface-raised px-5 py-5 sm:px-[22px]">
            <StepTitle n={1} title="Orden de compra del cliente" />
            <div className="mt-4 grid grid-cols-1 gap-x-3.5 sm:grid-cols-3 sm:pl-[34px]">
              <TextInput
                label="Número de orden (OC)"
                autoComplete="off"
                {...register("order_number")}
                error={formState.errors.order_number?.message}
              />
              <TextInput
                label="Fecha de recepción"
                type="date"
                max={today}
                {...register("receipt_date")}
                error={formState.errors.receipt_date?.message}
              />
              <div className="mb-4" aria-live="polite">
                <div className="flex h-[52px] flex-col justify-center rounded-lg border border-dashed border-border-strong bg-surface px-3.5">
                  <span className="text-[11px] font-semibold text-ink-muted">Cliente</span>
                  <span className={clsx("truncate text-[15px]", firstClient ? "font-medium" : "text-ink-muted")}>
                    {firstClient ?? "—"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-muted">Sale de la primera caja que elijas.</p>
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-3.5 rounded-lg border border-line bg-surface-raised px-5 py-5 sm:px-[22px]">
            <StepTitle n={2} title="Cajas" sub="Cada caja se registra como una orden con su propio lote" />
            {fields.map((field, index) => (
              <LineCard
                key={field.id}
                index={index}
                info={info[field.id]}
                picking={picking.has(field.id)}
                register={register}
                errors={formState.errors}
                values={lines?.[index]}
                today={today}
                boxes={boxes}
                preferredClient={firstClient}
                exclude={usedSymbols.filter((s) => s !== lines?.[index]?.symbol)}
                canRemove={fields.length > 1}
                onPick={(option) => pickBox(field.id, option)}
                onChangeBox={() => changeBox(field.id)}
                onCancelPick={
                  info[field.id]
                    ? () => setPicking((prev) => { const next = new Set(prev); next.delete(field.id); return next; })
                    : undefined
                }
                onRemove={() => remove(index)}
              />
            ))}
            <button
              type="button"
              onClick={addLine}
              className="inline-flex h-10 items-center gap-1.5 self-start rounded-md border border-dashed border-border-strong bg-surface-raised px-3.5 text-sm font-semibold text-primary hover:bg-primary-soft sm:ml-[34px]"
            >
              <PlusIcon className="h-4 w-4" />
              Agregar otra caja a esta OC
            </button>
          </section>
        </div>

        <aside className="flex flex-col gap-3 lg:sticky lg:top-6 lg:col-span-3">
          <section className="rounded-lg border border-line bg-surface-raised px-5 py-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-accent-ink">
              Resumen
            </p>
            <ul className="mt-2 text-[13px]">
              {rows.map((r) => (
                <li key={r.id} className="flex justify-between gap-3 border-t border-line py-2">
                  <span className="min-w-0 truncate">
                    <b>{r.symbol || "Caja sin elegir"}</b>
                    {r.qty > 0 && <span className="text-ink-muted"> · {formatNumber(r.qty)} pzas</span>}
                  </span>
                  <b className="whitespace-nowrap">{r.subtotal ? formatCurrency(r.subtotal) : "—"}</b>
                </li>
              ))}
            </ul>
            <dl className="text-[13px]">
              <div className="flex justify-between border-t border-line py-2">
                <dt className="text-ink-muted">Subtotal</dt>
                <dd className="font-semibold">{formatCurrency(subtotal)}</dd>
              </div>
              <div className="flex justify-between border-t border-line py-2">
                <dt className="text-ink-muted">IVA 16 %</dt>
                <dd className="font-semibold">{formatCurrency(subtotal * 0.16)}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-line py-2">
                <dt className="font-semibold">Total factura</dt>
                <dd className="font-display text-lg font-bold">{formatCurrency(subtotal * 1.16)}</dd>
              </div>
              <div className="flex justify-between border-t border-line py-2">
                <dt className="text-ink-muted">Kilos</dt>
                <dd className="font-semibold">{formatNumber(kg)} kg</dd>
              </div>
            </dl>
            <div className="mt-3 hidden flex-col gap-1.5 lg:flex">
              <Button type="submit" size="lg" disabled={!!saving}>
                {cta}
              </Button>
              <Link href="/dashboard/ordenes" className={buttonClasses("ghost")}>
                Cancelar
              </Link>
            </div>
          </section>
          <p className="rounded-lg bg-primary-soft px-3.5 py-3 text-[13px] text-primary-ink">
            Se crean como <b>Abiertas</b> y entran al programa de la corrugadora la próxima vez que se genere.
          </p>
        </aside>
      </div>

      {/* Celular y tableta: total y botón siempre a la mano. */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex md:left-64 items-center gap-3 border-t border-line bg-surface-raised px-4 py-3 shadow-lg lg:hidden">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-muted">Total factura</p>
          <p className="font-display text-lg font-bold">{formatCurrency(subtotal * 1.16)}</p>
        </div>
        <Button type="submit" disabled={!!saving}>
          {cta}
        </Button>
      </div>
    </form>
  );
}

function LineCard({
  index,
  info,
  picking,
  register,
  errors,
  values,
  today,
  boxes,
  preferredClient,
  exclude,
  canRemove,
  onPick,
  onChangeBox,
  onCancelPick,
  onRemove,
}: {
  index: number;
  info?: LineInfo;
  picking: boolean;
  register: UseFormRegister<NewOrderValues>;
  errors: FieldErrors<NewOrderValues>;
  values?: NewOrderValues["lines"][number];
  today: string;
  boxes: BoxOption[];
  preferredClient?: string;
  exclude: string[];
  canRemove: boolean;
  onPick: (box: BoxOption) => void;
  onChangeBox: () => void;
  onCancelPick?: () => void;
  onRemove: () => void;
}) {
  const e = errors.lines?.[index];
  const [showComment, setShowComment] = useState(!!values?.comments);
  const data = info?.status === "ready" ? info.data : null;
  const last = data?.last_order ?? null;
  const days = daysUntil(values?.estimated_delivery_date, today);
  const price = values?.unit_cost;
  const priceHint = !data
    ? undefined
    : !last
      ? "Primera vez que se pide: captúralo"
      : isNum(price) && price === last.unit_cost
        ? "Igual que la última orden"
        : `Última orden: ${formatCurrency(last.unit_cost)}`;

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 sm:ml-[34px]">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          {picking || !info ? (
            <BoxPicker
              boxes={boxes}
              preferredClient={preferredClient}
              exclude={exclude}
              onSelect={onPick}
              onCancel={onCancelPick}
              error={e?.symbol?.message}
            />
          ) : (
            <>
              <p className="flex flex-wrap items-center gap-2">
                <b className="font-display text-[17px] text-primary">{info.option.symbol}</b>
                <Chip>{boxSpecs(info.option)}</Chip>
                {info.status === "loading" && <Chip>Revisando lámina…</Chip>}
                {data && (
                  <Chip tone={data.has_sheet ? "success" : "danger"}>
                    {data.has_sheet ? "✓ Hay lámina compatible" : "✕ Sin lámina compatible: no podrá programarse"}
                  </Chip>
                )}
                {preferredClient && info.option.client !== preferredClient && (
                  <Chip tone="warning">Es de {info.option.client}</Chip>
                )}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {info.status === "error"
                  ? "No se pudo leer la ficha de esta caja. "
                  : last
                    ? `Última orden: ${formatDateToLocal(last.receipt_date)} · ${formatNumber(last.quantity)} pzas · ${formatCurrency(last.unit_cost)} (${last.order_number}) · `
                    : data
                      ? "Nunca se ha pedido · "
                      : ""}
                <button type="button" onClick={onChangeBox} className="font-semibold text-primary underline">
                  Cambiar caja
                </button>
              </p>
              {e?.symbol?.message && <p className="mt-1 text-sm font-semibold text-danger">{e.symbol.message}</p>}
            </>
          )}
        </div>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="rounded-md p-1.5 text-danger hover:bg-danger-soft"
            aria-label={`Quitar ${values?.symbol || "esta caja"}`}
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        )}
      </div>

      {info && (
        <>
          <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2 xl:grid-cols-4">
            <TextInput
              label="Cantidad"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              {...register(`lines.${index}.quantity`, { valueAsNumber: true })}
              iconRight={<span className="text-sm">pzas</span>}
              error={e?.quantity?.message}
            />
            <TextInput
              label="Fecha de entrega"
              type="date"
              min={today}
              {...register(`lines.${index}.estimated_delivery_date`)}
              hint={days === null ? undefined : days === 0 ? "Hoy" : days === 1 ? "Mañana" : days > 0 ? `En ${days} días` : undefined}
              error={e?.estimated_delivery_date?.message}
            />
            <TextInput
              label="Precio unitario"
              type="number"
              inputMode="decimal"
              min={0.01}
              step={0.01}
              {...register(`lines.${index}.unit_cost`, { valueAsNumber: true })}
              iconRight={<span className="text-sm">MXN</span>}
              hint={priceHint}
              error={e?.unit_cost?.message}
            />
            <TextInput
              label="Lote Arapack"
              autoComplete="off"
              {...register(`lines.${index}.arapack_lot`)}
              hint="Sugerido; puedes cambiarlo"
              error={e?.arapack_lot?.message}
            />
          </div>
          <div className="flex flex-wrap items-start gap-3">
            <SelectField label="Repetición o nuevo" className="w-48" {...register(`lines.${index}.repetition_new`)}>
              <option value="REPETICION">Repetición</option>
              <option value="NUEVO">Nuevo</option>
            </SelectField>
            {!showComment && (
              <button
                type="button"
                onClick={() => setShowComment(true)}
                className="mt-3.5 text-[13px] font-semibold text-primary underline"
              >
                + Comentario
              </button>
            )}
          </div>
          {showComment && (
            <TextArea
              label="Comentario"
              optional
              rows={2}
              className="mb-0"
              {...register(`lines.${index}.comments`)}
              error={e?.comments?.message}
            />
          )}
        </>
      )}
    </div>
  );
}
