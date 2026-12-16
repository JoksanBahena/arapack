import { formatNumber, formatTime, formatWeekday } from "@/app/lib/utils";
import { dayOf, type RunGroup } from "./run-state";

// Corrugadora · versión para imprimir: toda la semana, día por día, con sus cajas.
// Solo se ve al imprimir (la pantalla usa la tabla con detalle).
export default function PrintSheet({
  groups,
  days,
  numberOf,
}: {
  groups: RunGroup[];
  days: string[];
  numberOf: (key: string) => number;
}) {
  return (
    <div className="hidden space-y-5 text-[11px] print:block">
      {days.map((day) => {
        const segments = groups.flatMap((g) =>
          g.segments.filter((s) => dayOf(s) === day).map((s) => ({ group: g, segment: s }))
        );
        return (
          <section key={day} className="break-inside-avoid">
            <h2 className="mb-1 font-display text-sm font-bold capitalize">{formatWeekday(day)}</h2>
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-ink text-left">
                  <th className="py-1 pr-2">#</th>
                  <th className="pr-2">Horario</th>
                  <th className="pr-2">ECT · rollo · papeles</th>
                  <th className="pr-2 text-right">Metros</th>
                  <th className="pr-2 text-right">Refile</th>
                  <th className="pr-2">Cajas</th>
                  <th>Producida</th>
                </tr>
              </thead>
              <tbody>
                {segments.map(({ group, segment: s }) => (
                  <tr key={s.id} className="border-b border-line align-top">
                    <td className="py-1 pr-2 font-bold">
                      C{numberOf(group.key)}
                      {s.segment_count > 1 && ` (${s.segment_index}/${s.segment_count})`}
                    </td>
                    <td className="pr-2 font-mono">
                      {formatTime(s.start_time)}–{formatTime(s.end_time)}
                    </td>
                    <td className="pr-2">
                      {s.roll_change && <b>Cambio de rollo · </b>}
                      ECT {s.sheet.ect.join("/")} · {s.sheet.roll_width} cm · {s.sheet.p1}/{s.sheet.p2}/{s.sheet.p3}
                      {s.treatment && " · antihumedad"}
                    </td>
                    <td className="pr-2 text-right font-mono">{formatNumber(s.linear_meters)}</td>
                    <td className="pr-2 text-right font-mono">
                      {s.refile} cm{s.authorized_refile && " *"}
                    </td>
                    <td className="pr-2">
                      {s.processed_boxes.map((b) => (
                        <div key={b.arapack_lot}>
                          {b.symbol} · <span className="font-mono">{b.arapack_lot}</span> · {b.output} sal. ·{" "}
                          {formatNumber(b.quantity)} pzas
                          {b.surplus > 0 && ` (+${formatNumber(b.surplus)} de más)`}
                        </div>
                      ))}
                    </td>
                    <td>{s.status === "PRODUCIDA" ? "Sí" : "☐"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );
      })}
      <p>* Refile por autorizar.</p>
    </div>
  );
}
