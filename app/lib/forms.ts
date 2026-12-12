// Ayudas para formularios del lado del cliente.

type BoxFormValues = {
  symbol: string;
  ect: number;
  liner: string;
  width: number;
  length: number;
  flute: string;
  treatment: number | boolean;
  client: string;
  status: string;
  type: string;
  weight?: number | null;
  creases: { r1?: number | null; r2?: number | null; r3?: number | null };
  inks: {
    gcmi_1?: string | null;
    gcmi_2?: string | null;
    gcmi_3?: string | null;
    gcmi_4?: string | null;
  };
  pdf_link?: File[];
};

/** Convierte los valores del formulario de caja al multipart que espera la API. */
export function boxToFormData(values: BoxFormValues, fileField: "file" | "pdf_file"): FormData {
  const data = new FormData();
  data.append("symbol", values.symbol.trim());
  data.append("ect", String(values.ect));
  data.append("liner", values.liner);
  data.append("width", String(values.width));
  data.append("length", String(values.length));
  data.append("flute", values.flute);
  data.append("treatment", values.treatment ? "true" : "false");
  data.append("client", values.client);
  data.append("box_status", values.status);
  data.append("box_type", values.type);
  if (values.weight != null) data.append("weight", String(values.weight));

  const creases = [values.creases.r1, values.creases.r2, values.creases.r3];
  creases.forEach((value, i) => {
    if (value != null && !Number.isNaN(value)) data.append(`crease${i + 1}`, String(value));
  });
  (["gcmi_1", "gcmi_2", "gcmi_3", "gcmi_4"] as const).forEach((key) => {
    data.append(key, values.inks[key] ?? "");
  });

  const file = values.pdf_link?.[0];
  if (file) data.append(fileField, file);
  return data;
}

/** Mensaje de error que viene de una acción del servidor. */
export function errorOf(result: { ok: boolean } & { error?: string }, fallback: string) {
  return result.ok ? fallback : result.error || fallback;
}
