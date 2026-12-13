import { buttonClasses } from "@/app/ui/button";
import StatusMessage from "@/app/ui/status-message";
import Link from "next/link";

export default function NotFound() {
  return (
    <StatusMessage
      tone="missing"
      title="No se encontró la caja"
      actions={
        <Link href="/dashboard/cajas" className={buttonClasses("primary")}>
          Ir a Cajas
        </Link>
      }
    >
      La caja que buscas no existe o cambió de símbolo.
    </StatusMessage>
  );
}
