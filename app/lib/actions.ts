"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ApiError, apiFetch, detailToMessage, publicFetch } from "./api";
import type {
  ActionResult,
  Box,
  BoxStatus,
  DeliveryInfo,
  OrderDefaults,
  OrderLineInfo,
  ProductionReport,
  Program,
  PurchaseForm,
  Sheet,
  SheetFit,
  Shipping,
} from "./definitions";
import { clearSession, setSession } from "./session";

/** Ejecuta una llamada a la API y convierte los errores en un resultado para la UI. */
async function run<T>(
  status: number,
  call: () => Promise<T>,
  revalidate?: string
): Promise<ActionResult<T>> {
  try {
    const data = await call();
    if (revalidate) revalidatePath(revalidate, "layout");
    return { ok: true, status, data };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, status: error.status, error: error.message };
    }
    throw error; // incluye redirect() cuando la sesión expiró
  }
}

// ---------------------------------------------------------------- sesión

/** Solo se permite regresar a rutas internas (evita redirecciones a otros sitios). */
function safeRedirect(target: FormDataEntryValue | null): string {
  const value = typeof target === "string" ? target : "";
  return value.startsWith("/dashboard") && !value.startsWith("//") ? value : "/dashboard";
}

export async function authenticate(
  _prev: string | undefined,
  formData: FormData
): Promise<string | undefined> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!username || !password) return "Escribe tu usuario y contraseña.";

  let response: Response;
  try {
    response = await publicFetch("/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
  } catch {
    return "No se pudo conectar con el servidor.";
  }
  if (!response.ok) {
    try {
      return detailToMessage((await response.json()).detail);
    } catch {
      return "No se pudo iniciar sesión.";
    }
  }
  const { access_token, expires_in } = await response.json();
  await setSession(access_token, expires_in);
  redirect(safeRedirect(formData.get("redirectTo")));
}

export async function logout() {
  await clearSession();
  redirect("/");
}

// ---------------------------------------------------------------- cajas

export async function getBoxForPurchase(symbol: string) {
  return run(200, () => apiFetch<Box>("/v1/boxes/lookup", { query: { symbol } }));
}

export async function createBox(formData: FormData) {
  return run(201, () => apiFetch<Box>("/v1/boxes", { method: "POST", body: formData }),
    "/dashboard/cajas");
}

export async function changeBoxStatus(id: string, status: BoxStatus) {
  return run(
    200,
    () =>
      apiFetch<Box>(`/v1/boxes/${encodeURIComponent(id)}/status`, {
        method: "PATCH",
        body: { status },
      }),
    "/dashboard/cajas"
  );
}

export async function editBox(formData: FormData, id: string) {
  return run(
    200,
    () => apiFetch<Box>(`/v1/boxes/${encodeURIComponent(id)}`, { method: "PUT", body: formData }),
    "/dashboard/cajas"
  );
}

// ---------------------------------------------------------------- láminas

export async function createSheet(data: Sheet) {
  return run(201, () => apiFetch<Sheet>("/v1/sheets", { method: "POST", body: data }),
    "/dashboard/laminas");
}

export async function editSheet(data: Partial<Sheet>, id: string) {
  return run(
    200,
    () => apiFetch<Sheet>(`/v1/sheets/${encodeURIComponent(id)}`, { method: "PATCH", body: data }),
    "/dashboard/laminas"
  );
}

/** Qué cajas cabrían en un rollo con ese ancho y ECT (vista previa del formulario). */
export async function previewSheetFits(rollWidth: number, ect: number[]) {
  return run(200, () =>
    apiFetch<SheetFit[]>("/v1/sheets/preview-fits", { query: { roll_width: rollWidth, ect } })
  );
}

/** Activa o desactiva un rollo (el valor deseado, no un "invertir": repetirlo no cambia nada). */
export async function setSheetActive(id: string, active: boolean) {
  return run(
    200,
    () =>
      apiFetch<Sheet>(`/v1/sheets/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: { status: active },
      }),
    "/dashboard/laminas"
  );
}

// ---------------------------------------------------------------- pedidos

/** Datos de una caja elegida en "Nueva orden": ficha, última orden, lote sugerido y si hay lámina. */
export async function getOrderLineInfo(symbol: string) {
  return run(200, async (): Promise<OrderLineInfo> => {
    const [box, defaults, selection] = await Promise.all([
      apiFetch<Box>("/v1/boxes/lookup", { query: { symbol } }),
      apiFetch<OrderDefaults>("/v1/orders/defaults", { query: { symbol } }),
      apiFetch<{ valid_sheets: unknown[] }>("/v1/boxes/compatibility", { query: { symbol } }),
    ]);
    return { ...defaults, box, has_sheet: selection.valid_sheets.length > 0 };
  });
}

export async function createPurchase(data: PurchaseForm) {
  return run(201, () => apiFetch("/v1/orders", { method: "POST", body: data }),
    "/dashboard");
}

export async function createShipping(data: Shipping, arapack_lot: string) {
  return run(
    200,
    () => apiFetch(`/v1/orders/${encodeURIComponent(arapack_lot)}/shipments`, {
      method: "POST",
      body: data,
    }),
    "/dashboard"
  );
}

export async function completeShipping(arapack_lot: string, index: number) {
  return run(
    200,
    () => apiFetch(`/v1/orders/${encodeURIComponent(arapack_lot)}/shipments/${index}/complete`, {
      method: "POST",
    }),
    "/dashboard"
  );
}

export async function updateDeliveryInfo(arapack_lot: string, data: DeliveryInfo) {
  return run(
    200,
    () => apiFetch(`/v1/orders/${encodeURIComponent(arapack_lot)}`, {
      method: "PATCH",
      body: { estimated_delivery_date: data.new_delivery_date, quantity: data.new_quantity },
    }),
    "/dashboard"
  );
}

export async function changeStatusPurchase(arapack_lot: string, new_status: string) {
  return run(
    200,
    () => apiFetch(`/v1/orders/${encodeURIComponent(arapack_lot)}/status`, {
      method: "PATCH",
      body: { status: new_status },
    }),
    "/dashboard"
  );
}

// ---------------------------------------------------------------- programa

const PROGRAM_PATH = "/dashboard/corrugadora";

export async function generateProgram(year: number, week: number, force = false) {
  return run(
    200,
    () => apiFetch<Program>(`/v1/programs/${year}/${week}/generate`, { method: "POST", query: { force } }),
    PROGRAM_PATH
  );
}

export async function publishProgram(programId: string) {
  return run(
    200,
    () => apiFetch<Program>(`/v1/programs/${encodeURIComponent(programId)}/publish`, { method: "POST" }),
    PROGRAM_PATH
  );
}

export async function reorderProgram(programId: string, runKeys: string[]) {
  return run(
    200,
    () => apiFetch<Program>(`/v1/programs/${encodeURIComponent(programId)}/order`, {
      method: "PUT",
      body: { run_keys: runKeys },
    }),
    PROGRAM_PATH
  );
}

export async function deleteProgramRun(programId: string, runKey: string) {
  return run(
    200,
    () => apiFetch<Program>(
      `/v1/programs/${encodeURIComponent(programId)}/runs/${encodeURIComponent(runKey)}`,
      { method: "DELETE" }
    ),
    PROGRAM_PATH
  );
}

/** Marca una corrida como producida (con lo que realmente salió) o la regresa a programada. */
export async function setRunStatus(
  runId: string,
  status: "PROGRAMADA" | "PRODUCIDA",
  production?: ProductionReport
) {
  return run(
    200,
    () => apiFetch(`/v1/runs/${encodeURIComponent(runId)}`, {
      method: "PATCH",
      body: { status, production },
    }),
    PROGRAM_PATH
  );
}
