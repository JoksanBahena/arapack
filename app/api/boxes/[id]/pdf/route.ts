import { API_URL } from "@/app/lib/api";
import { getToken } from "@/app/lib/session";

/**
 * Muestra el PDF de una caja. El navegador no tiene el token, así que el
 * servidor de Next.js lo pide al backend en su nombre.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const token = await getToken();
  if (!token) return new Response("No autenticado", { status: 401 });

  const { id } = await params;
  // Los ids son UUID: cualquier otra cosa no llega al backend.
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return new Response("No encontrado", { status: 404 });
  }

  const upstream = await fetch(new URL(`/v1/boxes/${id}/pdf`, API_URL), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!upstream.ok) return new Response("PDF no encontrado", { status: upstream.status });

  return new Response(upstream.body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": upstream.headers.get("Content-Disposition") ?? "inline",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
