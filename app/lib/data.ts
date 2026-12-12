import "server-only";

import { notFound } from "next/navigation";
import { ApiError, apiFetch } from "./api";
import type {
  Backorder,
  Box,
  BoxesTable,
  OrderDefaults,
  OrderRun,
  Program,
  Purchase,
  PurchaseCounts,
  PurchasesTable,
  PurchaseView,
  Sheet,
  SheetsTable,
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
  return apiFetch<SessionUser>("/auth/me");
}

// ---------------------------------------------------------------- cajas

export function fetchFilteredBoxes(query: string, page: number) {
  return apiFetch<BoxesTable[]>("/boxes/getFilteredBoxes", { query: { query, page } });
}

export function fetchBoxesPages(query: string) {
  return apiFetch<number>("/boxes/getPages", { query: { query } });
}

export function fetchBoxBySymbol(symbol: string) {
  return orNotFound(
    apiFetch<Box & { _id: string }>(
      `/boxes/getBySymbol/${encodeURIComponent(decodeParam(symbol))}`
    )
  );
}

export function fetchBoxesSymbols() {
  return apiFetch<string[]>("/boxes/getSymbols");
}

// ---------------------------------------------------------------- láminas

export function fetchFilteredSheets(query: string, page: number) {
  return apiFetch<SheetsTable[]>("/sheets/getFilteredSheets", { query: { query, page } });
}

export function fetchSheetsPages(query: string) {
  return apiFetch<number>("/sheets/getPages", { query: { query } });
}

export function fetchSheetById(id: string) {
  return orNotFound(
    apiFetch<Sheet & { _id: string }>(`/sheets/getById/${encodeURIComponent(decodeParam(id))}`)
  );
}

export function fetchWildcardsSheetsBySymbol(symbol: string) {
  return apiFetch<{ valid_box_wildcards: Box[]; valid_sheets: SheetsTable[] }>(
    `/selections/filter/${encodeURIComponent(symbol)}`
  );
}

// ---------------------------------------------------------------- pedidos

export function fetchPendingProduction() {
  return apiFetch<Purchase[]>("/purchases/getFilterPurchasesByStatus");
}

export function fetchFilteredPurchases(query: string, page: number, view: PurchaseView = "todas") {
  return apiFetch<PurchasesTable[]>("/purchases/getFilteredPurchases", {
    query: { query, page, view },
  });
}

export function fetchPurchasesPages(query: string, view: PurchaseView = "todas") {
  return apiFetch<number>("/purchases/getPages", { query: { query, view } });
}

export function fetchPurchaseCounts(query: string) {
  return apiFetch<PurchaseCounts>("/purchases/getCounts", { query: { query } });
}

export function fetchAllBoxes() {
  return apiFetch<Box[]>("/boxes/getAll");
}

export function fetchOrderDefaults(symbol = "") {
  return apiFetch<OrderDefaults>("/purchases/orderDefaults", { query: { symbol } });
}

export function fetchOrderRuns(arapack_lot: string) {
  return apiFetch<OrderRun[]>("/program/order-runs", { query: { arapack_lot } });
}

export function fetchPurchaseById(arapack_lot: string) {
  return orNotFound(
    apiFetch<Purchase>("/purchases/getByArapackLot", {
      query: { arapack_lot: decodeParam(arapack_lot) },
    })
  );
}

export function fetchMonthlyInvoice() {
  return apiFetch<number>("/purchases/getMonthlyInvoice");
}

export function fetchBackorders() {
  return apiFetch<Backorder[]>("/purchases/getBackorders");
}

export function fetchMonthlyKilograms() {
  return apiFetch<number>("/purchases/getMonthlyKilograms");
}

// ---------------------------------------------------------------- programa

export function fetchProgram(year: number, week: number) {
  return apiFetch<Program>("/program/week", { query: { year, week } });
}
