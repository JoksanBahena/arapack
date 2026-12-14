import "server-only";

import { notFound } from "next/navigation";
import { ApiError, apiFetch } from "./api";
import type {
  Backorder,
  Box,
  BoxCounts,
  BoxesTable,
  BoxView,
  OrderDefaults,
  MonthStats,
  OrderRun,
  Page,
  RecentOrder,
  Program,
  Purchase,
  PurchaseCounts,
  PurchasesTable,
  PurchaseView,
  Sheet,
  SheetCounts,
  SheetsTable,
  SheetSummary,
  SheetView,
} from "./definitions";
import { getToken } from "./session";
import type { SessionUser } from "./session";

// Lecturas para componentes de servidor. Las escrituras están en actions.ts.

/** Next entrega los segmentos dinámicos aún codificados (p. ej. "DEG%20CE-10"). */
function decodeParam(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** Un 404 del backend muestra la página "no encontrado" en vez de un error. */
async function orNotFound<T>(request: Promise<T>): Promise<T> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

export async function fetchCurrentUser(): Promise<SessionUser | null> {
  if (!(await getToken())) return null;
  return apiFetch<SessionUser>("/v1/auth/me");
}

// ---------------------------------------------------------------- cajas

/** El filtro "todas" no se manda: la API lo entiende como sin filtro de estado. */
const boxStatusParam = (view: BoxView) => (view === "todas" ? {} : { status: view });

/** Una página de cajas con el total de páginas (GET /v1/boxes). */
export function fetchBoxesPage(query: string, page: number, view: BoxView = "todas") {
  return apiFetch<Page<BoxesTable>>("/v1/boxes", {
    query: { q: query, page, ...boxStatusParam(view) },
  });
}

export function fetchBoxCounts(query: string) {
  return apiFetch<BoxCounts>("/v1/boxes/counts", { query: { q: query } });
}

export function fetchRecentOrders(symbol: string, limit = 3) {
  return apiFetch<RecentOrder[]>("/v1/orders/recent", { query: { symbol, limit } });
}

export function fetchBoxBySymbol(symbol: string) {
  return orNotFound(
    apiFetch<BoxesTable>("/v1/boxes/lookup", { query: { symbol: decodeParam(symbol) } })
  );
}

/** Para la ficha de la lista: si la caja no existe (p. ej. un enlace viejo) se regresa null. */
export async function fetchBoxOrNull(symbol: string) {
  try {
    return await apiFetch<BoxesTable>("/v1/boxes/lookup", { query: { symbol } });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** Todas las cajas (para los selectores de los formularios). */
export async function fetchAllBoxes() {
  return (await apiFetch<Page<BoxesTable>>("/v1/boxes", { query: { page_size: 1000 } })).items;
}

export function fetchWildcardsSheetsBySymbol(symbol: string) {
  return apiFetch<{ valid_box_wildcards: BoxesTable[]; valid_sheets: SheetsTable[] }>(
    "/v1/boxes/compatibility",
    { query: { symbol } }
  );
}

// ---------------------------------------------------------------- láminas

const sheetActiveParam = (view: SheetView) =>
  view === "todos" ? {} : { active: view === "activos" };

/** Una página de rollos con el total de páginas (GET /v1/sheets). */
export function fetchSheetsPage(query: string, page: number, view: SheetView = "todos") {
  return apiFetch<Page<SheetsTable>>("/v1/sheets", {
    query: { q: query, page, ...sheetActiveParam(view) },
  });
}

export async function fetchAllSheets() {
  return (await apiFetch<Page<SheetsTable>>("/v1/sheets", { query: { page_size: 1000 } })).items;
}

export function fetchSheetCounts(query: string) {
  return apiFetch<SheetCounts>("/v1/sheets/counts", { query: { q: query } });
}

export function fetchSheetFitCounts() {
  return apiFetch<Record<string, number>>("/v1/sheets/fit-counts");
}

export function fetchSheetSummary(id: string) {
  return apiFetch<SheetSummary>(`/v1/sheets/${encodeURIComponent(id)}/summary`);
}

/** Para la ficha de la lista: un id que ya no existe regresa null. */
export async function fetchSheetOrNull(id: string) {
  try {
    return await apiFetch<SheetsTable>(`/v1/sheets/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 422)) return null;
    throw error;
  }
}

export function fetchSheetById(id: string) {
  return orNotFound(apiFetch<SheetsTable>(`/v1/sheets/${encodeURIComponent(decodeParam(id))}`));
}

// ---------------------------------------------------------------- órdenes

export function fetchOrdersPage(query: string, page: number, view: PurchaseView = "todas") {
  return apiFetch<Page<PurchasesTable>>("/v1/orders", { query: { q: query, page, view } });
}

export function fetchPurchaseCounts(query: string) {
  return apiFetch<PurchaseCounts>("/v1/orders/counts", { query: { q: query } });
}

export function fetchOrderDefaults(symbol = "") {
  return apiFetch<OrderDefaults>("/v1/orders/defaults", { query: { symbol } });
}

export function fetchOrderRuns(arapack_lot: string) {
  return apiFetch<OrderRun[]>(`/v1/orders/${encodeURIComponent(arapack_lot)}/runs`);
}

export function fetchPurchaseById(arapack_lot: string) {
  return orNotFound(
    apiFetch<Purchase>(`/v1/orders/${encodeURIComponent(decodeParam(arapack_lot))}`)
  );
}

export function fetchMonthStats() {
  return apiFetch<MonthStats>("/v1/orders/stats/month");
}

export function fetchBackorders() {
  return apiFetch<Backorder[]>("/v1/orders/backorders");
}

// ---------------------------------------------------------------- programa

export function fetchProgram(year: number, week: number) {
  return apiFetch<Program>(`/v1/programs/${year}/${week}`);
}
