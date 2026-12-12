import type { Program } from "@/app/lib/definitions";
import { formatNumber } from "@/app/lib/utils";
import { ExclamationCircleIcon, InformationCircleIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import Link from "next/link";

function Stat({ label, value, warn = false }: { label: string; value: string; warn?: boolean }) {
  return (
    <div
      className={clsx(
        "rounded-xl border p-4",
        warn ? "border-amber-200 bg-amber-50" : "border-gray-100 bg-white shadow-sm"
      )}
    >
      <p className="text-xs text-gray-500">{label}</p>
      <p className={clsx("mt-1 text-2xl font-semibold", warn && "text-amber-800")}>{value}</p>
    </div>
  );
}

export default function ProgramSummary({ program }: { program: Program }) {
  const { summary, unassigned } = program;
  const elsewhere = program.elsewhere ?? [];
  if (!program.id) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center text-gray-500">
        Esta semana todavía no tiene programa. Usa “Generar programa” para crearlo a partir de los
        pedidos pendientes.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Stat label="Corridas" value={formatNumber(summary.runs)} />
        <Stat label="Metros lineales" value={formatNumber(summary.linear_meters)} />
        <Stat label="Refile promedio" value={`${summary.average_refile_pct.toFixed(1)} %`} />
        <Stat label="Cambios de rollo" value={formatNumber(summary.roll_changes)} />
        <Stat
          label="Refile por autorizar"
          value={formatNumber(summary.authorized_refile_runs)}
          warn={summary.authorized_refile_runs > 0}
        />
        <Stat
          label="Pedidos que llegan tarde"
          value={formatNumber(summary.late_orders.length)}
          warn={summary.late_orders.length > 0}
        />
      </div>

      {elsewhere.length > 0 && (
        <div className="flex gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900 print:hidden">
          <InformationCircleIcon className="h-5 w-5 shrink-0" />
          <div className="space-y-1">
            {summary.runs === 0 && (
              <p className="font-medium">
                No hay nada que programar aquí: los pedidos pendientes ya tienen lugar en otra semana.
              </p>
            )}
            <ul>
              {elsewhere.map((e) => (
                <li key={`${e.year}-${e.week}`}>
                  {e.orders} pedido(s) ya están en la{" "}
                  <Link
                    href={`/dashboard/corrugadora?year=${e.year}&week=${e.week}`}
                    className="font-medium underline"
                  >
                    semana {e.week} · {e.year}
                  </Link>{" "}
                  ({e.status === "PUBLICADO" ? "publicada" : "borrador"}).
                </li>
              ))}
            </ul>
            <p className="text-blue-800">
              Un pedido no se programa dos veces. Para moverlo aquí, quita su corrida en esa
              semana y vuelve a generar esta.
            </p>
          </div>
        </div>
      )}

      {summary.late_orders.length > 0 && (
        <p className="text-sm text-amber-800">
          Terminan después de su fecha de entrega: {summary.late_orders.join(", ")}
        </p>
      )}

      {unassigned.length > 0 && (
        <details className="rounded-xl border border-red-200 bg-red-50 p-4 print:hidden" open>
          <summary className="flex cursor-pointer items-center gap-2 font-medium text-red-800">
            <ExclamationCircleIcon className="h-5 w-5" />
            {unassigned.length} pedido(s) sin programar completo
          </summary>
          <table className="mt-3 w-full text-sm">
            <thead className="text-left text-xs uppercase text-red-700">
              <tr>
                <th className="py-1">Lote</th>
                <th>Caja</th>
                <th className="text-right">Piezas pendientes</th>
                <th className="pl-4">Motivo</th>
              </tr>
            </thead>
            <tbody>
              {unassigned.map((u) => (
                <tr key={`${u.arapack_lot}-${u.reason}`} className="border-t border-red-100">
                  <td className="py-1">{u.arapack_lot}</td>
                  <td>{u.symbol}</td>
                  <td className="text-right">{formatNumber(u.pending)}</td>
                  <td className="pl-4">{u.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </div>
  );
}
