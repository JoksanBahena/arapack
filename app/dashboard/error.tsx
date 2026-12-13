"use client";

import { Button } from "@/app/ui/button";
import StatusMessage from "@/app/ui/status-message";
import { useRouter } from "next/navigation";
import { startTransition } from "react";

// Error de cualquier pantalla del tablero (se muestra dentro del menú lateral).
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  const reload = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  return (
    <StatusMessage
      tone="error"
      title="Algo salió mal"
      actions={<Button onClick={reload}>Volver a intentar</Button>}
    >
      <p>{error.message || "No se pudo completar la operación."}</p>
      <p className="mt-1">Revisa tu conexión o inténtalo de nuevo en un momento.</p>
    </StatusMessage>
  );
}
