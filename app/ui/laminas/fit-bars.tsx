import type { SheetFit } from "@/app/lib/definitions";
import clsx from "clsx";

// Cómo se aprovecha un rollo con cada caja que cabe: bloques = salidas de la caja,
// rayado = refile (desperdicio). Rojo si el refile requiere autorización.
export default function FitBars({ fits, rollWidth }: { fits: SheetFit[]; rollWidth: number }) {
  if (fits.length === 0) {
    return <p className="text-[13px] text-ink-muted">Ninguna caja cabe en este rollo.</p>;
  }
  return (
    <ul>
      {fits.map((f) => (
        <li
          key={f.symbol}
          className="grid grid-cols-[88px_1fr_auto] items-center gap-2.5 border-t border-line py-1.5 text-xs first:border-t-0"
        >
          <span className="truncate font-mono font-semibold" title={`${f.symbol} · ${f.client}`}>
            {f.symbol}
          </span>
          <span
            className="flex h-[22px] overflow-hidden rounded-[3px] border border-kraft-700"
            role="img"
            aria-label={`${f.outputs} salidas de ${f.width} cm, ${f.refile} cm de refile`}
          >
            {Array.from({ length: f.outputs }, (_, i) => (
              <span
                key={i}
                className="flex items-center justify-center overflow-hidden border-r border-white bg-primary text-[10px] text-white"
                style={{ width: `${(f.width / rollWidth) * 100}%` }}
              >
                {f.width}
              </span>
            ))}
            <span
              className="flex-1"
              style={{
                background: f.needs_authorization
                  ? "repeating-linear-gradient(45deg,#FDE7E5 0 4px,#F4B8B2 4px 8px)"
                  : "repeating-linear-gradient(45deg,#E8D3BD 0 4px,#D3B59A 4px 8px)",
              }}
            />
          </span>
          <span className={clsx("whitespace-nowrap text-right", f.needs_authorization ? "font-semibold text-danger" : "text-ink-muted")}>
            {f.outputs} {f.outputs === 1 ? "salida" : "salidas"} · {f.refile} cm
          </span>
        </li>
      ))}
    </ul>
  );
}
