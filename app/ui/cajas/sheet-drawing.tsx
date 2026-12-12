// Dibujo a escala de la lámina de una caja: el largo va a lo horizontal y el ancho a lo
// vertical, dividido por los rayados (R1, R2, R3). Sirve igual en el servidor y en el formulario.
export default function SheetDrawing({
  length,
  width,
  creases,
  maxWidth = 380,
  maxHeight = 190,
  labels = true,
}: {
  length: number;
  width: number;
  creases: (number | null | undefined)[];
  maxWidth?: number;
  maxHeight?: number;
  labels?: boolean;
}) {
  if (!(length > 0) || !(width > 0)) {
    return (
      <div className="flex h-28 items-center justify-center rounded-md bg-surface-sunken text-sm text-ink-muted">
        Captura largo y ancho para ver la lámina
      </div>
    );
  }
  const scale = Math.min(maxWidth / length, maxHeight / width);
  const bands = creases.filter((c): c is number => typeof c === "number" && c > 0);
  const parts = bands.length ? bands : [width];
  const total = parts.reduce((a, b) => a + b, 0);
  const h = width * scale;

  return (
    <figure
      className="flex items-stretch gap-2"
      aria-label={`Lámina de ${length} × ${width} cm${bands.length ? `, rayados ${bands.join(" / ")} cm` : ""}`}
    >
      <div className="min-w-0 flex-1">
        {labels && <p className="mb-1 text-center text-[11px] text-ink-muted">Largo {length} cm</p>}
        <div
          className="mx-auto flex max-w-full flex-col overflow-hidden rounded-[2px] border-2 border-kraft-700"
          style={{
            width: length * scale,
            height: h,
            background: "repeating-linear-gradient(90deg,#E8D3BD 0 6px,#E2CBB2 6px 7px)",
          }}
          aria-hidden="true"
        >
          {parts.map((value, i) => (
            <div
              key={i}
              className="flex min-h-0 items-center justify-center border-dashed border-kraft-700 font-mono text-[11px] font-semibold text-kraft-900 [&:not(:first-child)]:border-t-[1.5px]"
              style={{ flex: `${value / total} 1 0` }}
            >
              {labels && bands.length > 0 && (h * value) / total >= 14 ? `${value} cm` : ""}
            </div>
          ))}
        </div>
      </div>
      {labels && (
        <p className="mt-4 text-[11px] text-ink-muted [writing-mode:vertical-rl]">Ancho {width} cm</p>
      )}
    </figure>
  );
}
