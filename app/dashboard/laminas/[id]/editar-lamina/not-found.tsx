import { buttonClasses } from "@/app/ui/button";
import StatusMessage from "@/app/ui/status-message";
import Link from "next/link";

export default function NotFound() {
  return (
    <StatusMessage
      tone="missing"
      title="No se encontró el rollo"
      actions={
        <Link href="/dashboard/laminas" className={buttonClasses("primary")}>
          Ir a Láminas
        </Link>
      }
    >
      El rollo que buscas no existe o fue eliminado.
    </StatusMessage>
  );
}
