import "server-only";

import { redirect } from "next/navigation";
import { getToken } from "./session";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:8000";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

/** Convierte el `detail` de FastAPI (texto o lista de errores) en un mensaje legible. */
function detailToMessage(detail: unknown): string {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((d) => {
        const field = Array.isArray(d?.loc) ? d.loc[d.loc.length - 1] : "";
        return field ? `${field}: ${d?.msg}` : String(d?.msg ?? d);
      })
      .join(". ");
  }
  return "Error inesperado";
}

type FetchOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  query?: Record<string, string | number | boolean | (string | number)[] | undefined>;
};

/**
 * Llama a la API del backend con el token de la sesión.
 * Si la sesión expiró, manda al usuario al login.
 */
export async function apiFetch<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const token = await getToken();
  if (!token) redirect("/");

  const url = new URL(path, API_URL);
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (Array.isArray(value)) value.forEach((item) => url.searchParams.append(key, String(item)));
    else if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }

  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${token}`);
  let body: BodyInit | undefined;
  if (options.body instanceof FormData) {
    body = options.body;
  } else if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(options.body);
  }

  let response: Response;
  try {
    response = await fetch(url, { ...options, headers, body, cache: "no-store" });
  } catch {
    throw new ApiError(503, "No se pudo conectar con el servidor");
  }

  if (response.status === 401) redirect("/?expired=1");
  if (!response.ok) {
    let message = `Error ${response.status}`;
    try {
      message = detailToMessage((await response.json()).detail);
    } catch {
      /* respuesta sin JSON */
    }
    throw new ApiError(response.status, message);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

/** Llamada sin token (solo para el login). */
export async function publicFetch(path: string, init: RequestInit): Promise<Response> {
  return fetch(new URL(path, API_URL), { ...init, cache: "no-store" });
}

export { API_URL, detailToMessage };
