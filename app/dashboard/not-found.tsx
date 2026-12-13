import { buttonClasses } from "@/app/ui/button";
import StatusMessage from "@/app/ui/status-message";
import Link from "next/link";

export default function NotFound() {
  return (
    <StatusMessage
      tone="missing"
      title="No encontrado"
      actions={
        <Link href="/dashboard" className={buttonClasses("primary")}>
          Volver al inicio
        </Link>
      }
    >
      El registro que buscas no existe o fue eliminado.
    </StatusMessage>
  );
}
