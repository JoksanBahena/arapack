// Tipos de los datos que devuelve la API (moprocor-back, /v1).

/** Una página de una lista (GET /v1/boxes, /v1/sheets, /v1/orders). */
export type Page<T> = {
  items: T[];
  total: number;
  page: number;
  pages: number;
  page_size: number;
};

export type BoxStatus = "APPROVED" | "PENDING" | "OBSOLETE";

export type Box = {
  id?: string;
  symbol: string;
  ect: number;
  liner: string;
  width: number;
  length: number;
  flute: string;
  treatment: boolean;
  client: string;
  creases: { r1?: number | null; r2?: number | null; r3?: number | null };
  inks: {
    gcmi_1?: string | null;
    gcmi_2?: string | null;
    gcmi_3?: string | null;
    gcmi_4?: string | null;
  };
  weight?: number | null;
  status: BoxStatus;
  type: string;
  pdf_link: string;
};

export type BoxesTable = Box & { id: string };

export type Sheet = {
  id?: string;
  roll_width: number;
  p1: number;
  p2: number;
  p3: number;
  ect: number[];
  grams: number;
  available_meters: number;
  description?: string;
  boxes: string[];
  speed: number;
  status: boolean;
};

export type SheetsTable = Sheet & { id: string };

export type PurchaseStatus = "ABIERTO" | "PARCIAL" | "COMPLETADO" | "CANCELADO";
export type ProductionStatus = "PENDIENTE" | "PARCIAL" | "PRODUCIDO";

export type Shipping = {
  initial_shipping_date: string;
  quantity: number;
  comment?: string;
  finish_shipping_date?: string | null;
};

export type Purchase = {
  id?: string;
  receipt_date: string;
  order_number: string;
  client: string;
  symbol: string;
  repetition_new: string;
  type: string;
  flute: string;
  liner: string;
  ect: number;
  number_of_inks: number;
  quantity: number;
  estimated_delivery_date: string;
  unit_cost: number;
  arapack_lot: string;
  subtotal: number;
  total_invoice: number;
  weight: number;
  total_kilograms: number;
  delivery_dates: Shipping[];
  missing_quantity: number;
  produced_quantity: number;
  status: PurchaseStatus;
  production_status: ProductionStatus;
  comments: string;
  pending_kilograms: number;
  created_at: string;
  week_of_year?: number;
};

export type PurchasesTable = Purchase & { id: string };

/** Vistas de la lista de órdenes (botones de filtro). */
export type PurchaseView = "activas" | "retrasadas" | "semana" | "completadas" | "canceladas" | "todas";
export type PurchaseCounts = Record<PurchaseView, number>;

/** Datos que se capturan al registrar un pedido; los totales los calcula el servidor. */
export type PurchaseForm = {
  receipt_date: string;
  order_number: string;
  client: string;
  symbol: string;
  repetition_new: string;
  type: string;
  flute: string;
  liner: string;
  ect: number;
  number_of_inks: number;
  quantity: number;
  estimated_delivery_date: string;
  unit_cost: number;
  arapack_lot: string;
  weight: number;
  comments?: string;
};

export type DeliveryInfo = {
  new_delivery_date?: string;
  new_quantity?: number;
};

/** Facturación (con IVA) y kilos de las órdenes recibidas en el mes. */
export type MonthStats = { year: number; month: number; invoice: number; kilograms: number };

export type Backorder = {
  arapack_lot: string;
  estimated_delivery_date: string;
  quantity: number;
  missing_quantity: number;
  delivery_delay_days: number;
};

// ---------------------------------------------------------------- programa

export type ProcessedBox = {
  order_number: string;
  arapack_lot: string;
  symbol: string;
  quantity: number;
  output: number;
  hierarchy: "priority" | "complement";
  part: number;
  remaining: number;
  /** Piezas que saldrán de más porque la corrida se alarga para terminar el otro pedido. */
  surplus: number;
  /** Piezas buenas reales; null mientras no se produce. */
  good_quantity: number | null;
  /** Merma real; null si no se capturó. */
  scrap_quantity: number | null;
};

export type ProductionRun = {
  id: string;
  program_id: string;
  run_key: string;
  sequence: number;
  processed_boxes: ProcessedBox[];
  sheet: {
    id: string;
    roll_width: number;
    p1: number;
    p2: number;
    p3: number;
    ect: number[];
  };
  authorized_refile: boolean;
  refile: number;
  treatment: boolean;
  linear_meters: number;
  speed: number;
  scheduled_date: string;
  start_time: string;
  end_time: string;
  segment_index: number;
  segment_count: number;
  roll_change: boolean;
  status: "PROGRAMADA" | "PRODUCIDA";
  produced_at?: string | null;
  actual_meters: number | null;
  actual_start: string | null;
  actual_end: string | null;
  production_notes: string;
};

/** Lo que realmente salió de una corrida (PATCH /v1/runs/{id}). */
export type ProductionReport = {
  items: { arapack_lot: string; good_quantity: number; scrap_quantity: number | null }[];
  actual_meters: number | null;
  /** Hora de la planta, sin zona (AAAA-MM-DDTHH:mm). */
  actual_start: string | null;
  actual_end: string | null;
  notes: string;
};

/** Plan contra realidad de la semana; cada dato usa solo las corridas donde se capturó. */
export type ProductionTotals = {
  planned_pieces: number;
  good_pieces: number;
  scrap_pct: number | null;
  planned_meters: number;
  actual_meters: number | null;
};

export type UnassignedOrder = {
  arapack_lot: string;
  symbol: string;
  pending: number;
  reason: string;
};

export type ProgramSummary = {
  runs: number;
  linear_meters: number;
  average_refile_pct: number;
  roll_changes: number;
  authorized_refile_runs: number;
  late_orders: string[];
};

/** Pedidos pendientes que ya están en el programa de otra semana. */
export type ScheduledElsewhere = {
  year: number;
  week: number;
  status: "BORRADOR" | "PUBLICADO";
  orders: number;
};

export type Program = {
  id: string | null;
  year: number;
  week: number;
  status: "BORRADOR" | "PUBLICADO";
  generated_at: string | null;
  published_at: string | null;
  stale: boolean;
  unassigned: UnassignedOrder[];
  elsewhere: ScheduledElsewhere[];
  summary: ProgramSummary;
  production: ProductionTotals;
  production_runs: ProductionRun[];
};

/** Resultado de una acción del servidor. */
export type ActionResult<T = undefined> =
  | { ok: true; status: number; data?: T }
  | { ok: false; status: number; error: string };

/** Dónde aparece un pedido en los programas de la corrugadora (un segmento por fila). */
export type OrderRun = {
  year: number;
  week: number;
  program_status: "BORRADOR" | "PUBLICADO";
  run_number: number;
  scheduled_date: string;
  start_time: string;
  end_time: string;
  segment_index: number;
  segment_count: number;
  status: "PROGRAMADA" | "PRODUCIDA";
  quantity: number;
  good_quantity: number | null;
};

/** Sugerencias al capturar una orden (GET /v1/orders/defaults). */
export type OrderDefaults = {
  next_lot: string | null;
  last_order: {
    order_number: string;
    arapack_lot: string;
    receipt_date: string | null;
    quantity: number;
    unit_cost: number;
  } | null;
};

/** Lo que se muestra de una caja elegida en "Nueva orden". */
export type OrderLineInfo = OrderDefaults & { box: Box; has_sheet: boolean };

/** Filtro de la lista de cajas: todas o un estado. */
export type BoxView = "todas" | BoxStatus;
export type BoxCounts = Record<BoxView, number>;

/** Una orden reciente de una caja (GET /v1/orders/recent). */
export type RecentOrder = {
  order_number: string;
  arapack_lot: string;
  receipt_date: string | null;
  quantity: number;
  status: PurchaseStatus;
};

/** Filtro de la lista de rollos. */
export type SheetView = "todos" | "activos" | "inactivos";
export type SheetCounts = Record<SheetView, number>;

/** Cómo se aprovecha un rollo con una caja que va sola (misma cuenta que el programa). */
export type SheetFit = {
  symbol: string;
  client: string;
  width: number;
  ect: number;
  outputs: number;
  refile: number;
  needs_authorization: boolean;
};

export type SheetSummary = { fits: SheetFit[]; week_runs: number; week_meters: number };
