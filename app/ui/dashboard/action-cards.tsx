import clsx from "clsx";
import Link from "next/link";

// Inicio · tarjetas "por atender". Cada una lleva a donde se resuelve.
type Tone = "danger" | "warning" | "primary";

const TONES: Record<Tone | "ok", string> = {
  danger: "bg-danger-soft text-danger",
  warning: "bg-warning-soft text-warning",
  primary: "bg-primary-soft text-primary-ink",
  ok: "bg-success-soft text-success",
};

function ActionCard({
  eyebrow,
  count,
  label,
  okLabel,
  cta,
  href,
  tone,
}: {
  eyebrow: string;
  count: number;
  label: string;
  okLabel: string;
  cta: string;
  href: string;
  tone: Tone;
}) {
  const ok = count === 0;
  return (
    <Link
      href={href}
      className={clsx(
        "flex flex-col gap-1.5 rounded-lg px-5 py-[18px] transition hover:brightness-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        TONES[ok ? "ok" : tone]
      )}
    >
      <span className="text-[11px] font-bold uppercase leading-4 tracking-[0.08em]">{eyebrow}</span>
      <span className="font-display text-[32px] font-bold leading-9">{count}</span>
      <span className="text-sm font-semibold text-ink">{ok ? okLabel : label}</span>
      <span className="text-[13px] font-semibold">{cta} →</span>
    </Link>
  );
}

export default function ActionCards({
  backorders,
  refileToAuthorize,
  unassigned,
}: {
  backorders: number;
  refileToAuthorize: number;
  unassigned: number;
}) {
  return (
    <section aria-label="Por atender" className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <ActionCard
        eyebrow="Urgente"
        count={backorders}
        label={backorders === 1 ? "orden retrasada" : "órdenes retrasadas"}
        okLabel="Sin órdenes retrasadas"
        cta="Ver órdenes"
        href="/dashboard/ordenes"
        tone="danger"
      />
      <ActionCard
        eyebrow="Por autorizar"
        count={refileToAuthorize}
        label={refileToAuthorize === 1 ? "corrida con refile alto" : "corridas con refile alto"}
        okLabel="Sin refile por autorizar"
        cta="Revisar corridas"
        href="/dashboard/corrugadora"
        tone="warning"
      />
      <ActionCard
        eyebrow="Sin programar"
        count={unassigned}
        label={unassigned === 1 ? "pedido sin programar completo" : "pedidos sin programar completo"}
        okLabel="Todo está programado"
        cta="Abrir programa"
        href="/dashboard/corrugadora"
        tone="primary"
      />
    </section>
  );
}
