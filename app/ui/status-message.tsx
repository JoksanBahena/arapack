import { ExclamationTriangleIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";

// Guía de estilos Arapack → mensaje de página completa (error o "no encontrado").
export default function StatusMessage({
  tone,
  title,
  children,
  actions,
}: {
  tone: "error" | "missing";
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  const Icon = tone === "error" ? ExclamationTriangleIcon : MagnifyingGlassIcon;
  return (
    <main className="flex h-full flex-col items-center justify-center px-4 py-16 text-center">
      <span
        className={clsx(
          "flex h-14 w-14 items-center justify-center rounded-full",
          tone === "error" ? "bg-danger-soft text-danger" : "bg-surface-sunken text-ink-muted"
        )}
      >
        <Icon className="h-7 w-7" aria-hidden />
      </span>
      <h2 className="mt-4 font-display text-xl font-bold text-primary">{title}</h2>
      {children && <div className="mt-2 max-w-md text-sm text-ink-muted">{children}</div>}
      {actions && <div className="mt-5 flex flex-wrap justify-center gap-2">{actions}</div>}
    </main>
  );
}
