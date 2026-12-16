import { object, string, z } from "zod";
import { localDay } from "./utils";

export const createBoxSchema = object({
  client: string({
    required_error: "El cliente es requerido",
  }).min(1, "El cliente es requerido"),

  creases: object({
    r1: z
      .number()
      .transform((val) => Number(val))
      .refine((val) => !isNaN(val) && val >= 0, {
        message: "Debe ser un número válido mayor o igual a 0",
      })
      .optional(),
    r2: z
      .number()
      .transform((val) => Number(val))
      .refine((val) => !isNaN(val) && val >= 0, {
        message: "Debe ser un número válido mayor o igual a 0",
      })
      .optional(),
    r3: z
      .number()
      .transform((val) => Number(val))
      .refine((val) => !isNaN(val) && val >= 0, {
        message: "Debe ser un número válido mayor o igual a 0",
      })
      .optional(),
  }),

  inks: object({
    gcmi_1: z.string().optional(),
    gcmi_2: z.string().optional(),
    gcmi_3: z.string().optional(),
    gcmi_4: z.string().optional(),
  }),

  weight: z
    .number()
    .min(0.01, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El peso debe ser un número válido mayor o igual a 0",
    }),

  ect: z
    .number()
    .min(1, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El valor debe ser un número mayor o igual a 0",
    }),

  flute: string({
    required_error: "El valor es requerido",
  }).min(1, "Seleccione el tipo de flauta"),

  length: z
    .number()
    .min(1, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El largo debe ser un número válido mayor o igual a 0",
    }),

  liner: string({
    required_error: "El valor es requerido",
  }).min(1, "Seleccione el tipo de liner"),

  // En createBoxSchema
  pdf_link: z
    .array(z.instanceof(File), {
      invalid_type_error: "Debe ser un archivo válido",
      required_error: "El archivo es requerido",
    })
    .nonempty("El archivo es requerido"),

  status: z.enum(["APPROVED", "PENDING", "OBSOLETE"], {
    invalid_type_error: "El estado debe ser 'Pendiente' o 'Aprobado'",
  }),

  symbol: string({
    required_error: "El símbolo es requerido",
  }).min(1, "El símbolo es requerido"),

  treatment: z
    .number()
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El tratamiento debe ser un número válido mayor o igual a 0",
    }),

  type: z
    .string({
      required_error: "El tipo es requerido",
    })
    .min(1, "El tipo es requerido"),

  width: z
    .number()
    .min(1, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El ancho debe ser un número válido mayor o igual a 0",
    }),
});

export const updateBoxSchema = object({
  client: string({
    required_error: "El cliente es requerido",
  }).min(1, "El cliente es requerido"),

  creases: object({
    r1: z
      .number()
      .transform((val) => Number(val))
      .refine((val) => !isNaN(val) && val >= 0, {
        message: "Debe ser un número válido mayor o igual a 0",
      })
      .optional(),
    r2: z
      .number()
      .transform((val) => Number(val))
      .refine((val) => !isNaN(val) && val >= 0, {
        message: "Debe ser un número válido mayor o igual a 0",
      })
      .optional(),
    r3: z
      .number()
      .transform((val) => Number(val))
      .refine((val) => !isNaN(val) && val >= 0, {
        message: "Debe ser un número válido mayor o igual a 0",
      })
      .optional(),
  }),

  inks: object({
    gcmi_1: z.string().optional(),
    gcmi_2: z.string().optional(),
    gcmi_3: z.string().optional(),
    gcmi_4: z.string().optional(),
  }),

  weight: z
    .number()
    .min(0.01, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El peso debe ser un número válido mayor o igual a 0",
    }),

  ect: z
    .number()
    .min(1, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El valor debe ser un número mayor o igual a 0",
    }),

  flute: string({
    required_error: "El valor es requerido",
  }).min(1, "Seleccione el tipo de flauta"),

  length: z
    .number()
    .min(1, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El largo debe ser un número válido mayor o igual a 0",
    }),

  liner: string({
    required_error: "El valor es requerido",
  }).min(1, "Seleccione el tipo de liner"),

  // En createBoxSchema
  pdf_link: z
    .array(z.instanceof(File), {
      invalid_type_error: "Debe ser un archivo válido",
    })
    .optional(),

  status: z.enum(["APPROVED", "PENDING", "OBSOLETE"], {
    invalid_type_error: "El estado debe ser 'Pendiente' o 'Aprobado'",
  }),

  symbol: string({
    required_error: "El símbolo es requerido",
  }).min(1, "El símbolo es requerido"),

  treatment: z
    .number()
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El tratamiento debe ser un número válido mayor o igual a 0",
    }),

  type: z
    .string({
      required_error: "El tipo es requerido",
    })
    .min(1, "El tipo es requerido"),

  width: z
    .number()
    .min(1, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El ancho debe ser un número válido mayor o igual a 0",
    }),
});

export const createSheetSchema = object({
  boxes: z.array(z.string()).optional(),
  description: string().optional(),
  ect: z.array(z.string()).min(1, {
    message: "Ingrese al menos un valor",
  }),
  grams: z
    .number()
    .min(1, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El valor debe ser un número mayor o igual a 0",
    }),
  available_meters: z
    .number()
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El valor debe ser un número mayor o igual a 0",
    }),
  p1: z
    .number()
    .min(1, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El valor debe ser un número mayor o igual a 0",
    }),
  p2: z
    .number()
    .min(1, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El valor debe ser un número mayor o igual a 0",
    }),
  p3: z
    .number()
    .min(1, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El valor debe ser un número mayor o igual a 0",
    }),
  roll_width: z
    .number()
    .min(1, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El valor debe ser un número mayor o igual a 0",
    }),
  speed: z
    .number()
    .min(1, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El valor debe ser un número mayor a 0",
    }),
  status: z.string(),
});

export const createPurchaseSchema = object({
  receipt_date: string({
    required_error: "La fecha de recepción es requerida",
  })
    .min(1, "La fecha de recepción es requerida")
    .refine(
      (value) => {
        const date = new Date(value);
        const today = new Date();
        const sevenDaysAgo = new Date(today.setDate(today.getDate() - 7));
        return date >= sevenDaysAgo;
      },
      {
        message: "La fecha de recepción no puede ser mayor a 7 días antes",
      }
    ),

  order_number: string({
    required_error: "El número de orden es requerido",
  }).min(1, "El número de orden es requerido"),

  client: string({
    required_error: "El cliente es requerido",
  }).min(1, "El cliente es requerido"),

  symbol: string({
    required_error: "El símbolo es requerido",
  }).min(1, "El símbolo es requerido"),

  repetition_new: string({
    required_error: "Seleccione repetición o nuevo",
  }).min(1, "Seleccione repetición o nuevo"),

  type: string({
    required_error: "El tipo es requerido",
  }).min(1, "El tipo es requerido"),

  flute: string({
    required_error: "La flauta es requerida",
  }).min(1, "La flauta es requerida"),

  liner: string({
    required_error: "El liner es requerido",
  }).min(1, "El liner es requerido"),

  ect: z
    .number()
    .min(1, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El valor debe ser un número mayor o igual a 0",
    }),

  number_of_inks: z
    .number(),

  quantity: z
    .number()
    .min(1, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "La cantidad debe ser un número válido mayor o igual a 0",
    }),

  estimated_delivery_date: string({
    required_error: "La fecha estimada de entrega es requerida",
  })
    .min(1, "La fecha estimada de entrega es requerida")
    .refine(
      (value) => {
        const date = new Date(value);
        const today = new Date();
        today.setDate(today.getDate() - 1);
        return date >= today;
      },
      {
        message: "La fecha estimada de entrega no puede ser menor a hoy",
      }
    ),
  unit_cost: z
    .number()
    .min(0.01, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El costo unitario debe ser un número válido mayor o igual a 0",
    }),
  arapack_lot: string({
    required_error: "El lote Arapack es requerido",
  }).min(1, "El lote Arapack es requerido"),
  subtotal: z
    .number()
    .min(0.01, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El subtotal debe ser un número válido mayor o igual a 0",
    }),
  total_invoice: z
    .number()
    .min(0.01, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message:
        "El total de la factura debe ser un número válido mayor o igual a 0",
    }),
  weight: z
    .number()
    .min(0.01, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "El peso debe ser un número válido mayor o igual a 0",
    }),
  total_kilograms: z
    .number()
    .min(0.01, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message:
        "El total de kilogramos debe ser un número válido mayor o igual a 0",
    }),
  // delivered_quantity: z
  //   .number()
  //   .min(1, {
  //     message: "El valor debe ser mayor a 0",
  //   })
  //   .transform((val) => Number(val))
  //   .refine((val) => !isNaN(val) && val >= 0, {
  //     message:
  //       "La cantidad entregada debe ser un número válido mayor o igual a 0",
  //   }),
  // initial_shipping_date: string({
  //   required_error: "La fecha inicial de envío es requerida",
  // }).min(1, "La fecha inicial de envío es requerida")
  // .refine(
  //   (value) => {
  //     const date = new Date(value);
  //     const today = new Date();
  //     return date >= today;
  //   },
  //   {
  //     message: "La fecha inicial de envío no puede ser menor a hoy",
  //   }
  // ),
  // final_shipping_date: string({
  //   required_error: "La fecha final de envío es requerida",
  // }).min(1, "La fecha final de envío es requerida")
  // .refine(
  //   (value) => {
  //     const date = new Date(value);
  //     const today = new Date();
  //     return date >= today;
  //   },
  //   {
  //     message: "La fecha estimada de entrega no puede ser menor a hoy",
  //   }
  // ),
  // delivery_dates: z.array(z.string()).min(1, {
  //   message: "Ingrese al menos una fecha de entrega",
  // }),
  // missing_quantity: z
  //   .number()
  //   .min(1, {
  //     message: "El valor debe ser mayor a 0",
  //   })
  //   .transform((val) => Number(val))
  //   .refine((val) => !isNaN(val) && val >= 0, {
  //     message: "La cantidad faltante debe ser un número válido mayor o igual a 0",
  //   }),
  status: z
    .string({
      required_error: "El estado es requerido",
    })
    .min(1, "El estado es requerido"),
  comments: z.string().optional(),
  // pending_kilograms: z
  //   .number()
  //   .min(1, {
  //     message: "El valor debe ser mayor a 0",
  //   })
  //   .transform((val) => Number(val))
  //   .refine((val) => !isNaN(val) && val >= 0, {
  //     message: "Los kilogramos pendientes deben ser un número válido mayor o igual a 0",
  //   }),
  // delivery_delay_days: z
  //   .number()
  //   .min(1, {
  //     message: "El valor debe ser mayor a 0",
  //   })
  //   .transform((val) => Number(val))
  //   .refine((val) => !isNaN(val) && val >= 0, {
  //     message:
  //       "Los días de retraso deben ser un número válido mayor o igual a 0",
  //   }),
  // real_delivery_period: z
  //   .number()
  //   .min(1, {
  //     message: "El valor debe ser mayor a 0",
  //   })
  //   .transform((val) => Number(val))
  //   .refine((val) => !isNaN(val) && val >= 0, {
  //     message: "El periodo de entrega real debe ser un número válido mayor o igual a 0",
  //   }),
});

export const createShippingSchema = object({
  initial_shipping_date: string({
    required_error: "La fecha estimada de entrega es requerida",
  })
    .min(1, "La fecha estimada de entrega es requerida")
    .refine(
      (value) => {
        const date = new Date(value);
        const today = new Date();
        today.setDate(today.getDate() - 1);
        return date >= today;
      },
      {
        message: "La fecha estimada de entrega no puede ser menor a hoy",
      }
    ),
  quantity: z
    .number()
    .min(1, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "La cantidad debe ser un número válido mayor o igual a 0",
    }),
  comment: z.string().optional(),
});

export const updateDeliveryInfoSchema = object({
  new_delivery_date: string().refine(
    (value) => {
      const date = new Date(value);
      const today = new Date();
      today.setDate(today.getDate() - 1);
      return date >= today;
    },
    {
      message: "La fecha estimada de entrega no puede ser menor a hoy",
    }
  ),
  new_quantity: z
    .number()
    .min(1, {
      message: "El valor debe ser mayor a 0",
    })
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "La cantidad debe ser un número válido mayor o igual a 0",
    }),
});

// ------------------------------------------------------------ nueva orden

/** Una caja dentro de la orden de compra: se registra como una orden con su propio lote. */
export const newOrderLineSchema = object({
  symbol: string().min(1, "Elige la caja"),
  quantity: z
    .number({ invalid_type_error: "Escribe la cantidad" })
    .int("Solo piezas enteras")
    .min(1, "Debe ser mayor a 0"),
  estimated_delivery_date: string()
    .min(1, "Elige la fecha de entrega")
    .refine((value) => value >= localDay(new Date()), "No puede ser antes de hoy"),
  unit_cost: z
    .number({ invalid_type_error: "Escribe el precio" })
    .min(0.01, "Debe ser mayor a 0"),
  arapack_lot: string().trim().min(1, "Escribe el lote").max(40, "Máximo 40 caracteres"),
  repetition_new: z.enum(["REPETICION", "NUEVO"]),
  comments: string().max(1000, "Máximo 1000 caracteres"),
});

export const newOrderSchema = object({
  order_number: string().trim().min(1, "Escribe el número de orden").max(60, "Máximo 60 caracteres"),
  receipt_date: string()
    .min(1, "Elige la fecha de recepción")
    .refine((value) => value <= localDay(new Date()), "No puede ser una fecha futura")
    .refine((value) => {
      const limit = new Date();
      limit.setDate(limit.getDate() - 7);
      return value >= localDay(limit);
    }, "No puede ser de hace más de 7 días"),
  lines: z.array(newOrderLineSchema).min(1, "Agrega al menos una caja"),
}).superRefine((order, ctx) => {
  // Cada caja necesita un lote distinto.
  const seen = new Map<string, number>();
  order.lines.forEach((line, i) => {
    const lot = line.arapack_lot.trim();
    if (!lot) return;
    if (seen.has(lot)) {
      ctx.addIssue({ code: "custom", path: ["lines", i, "arapack_lot"], message: "Lote repetido en esta orden" });
    } else {
      seen.set(lot, i);
    }
  });
});

export type NewOrderValues = z.infer<typeof newOrderSchema>;

// ------------------------------------------------------------ cajas

/** Un campo numérico vacío llega como NaN (valueAsNumber): se toma como "sin valor". */
const optionalCm = z.preprocess(
  (v) => (typeof v === "number" && Number.isNaN(v) ? undefined : v),
  z.number({ invalid_type_error: "Escribe un número" }).min(0, "No puede ser negativo").optional()
);

export const boxFormSchema = object({
  client: string().trim().min(1, "Escribe el cliente").max(120, "Máximo 120 caracteres"),
  symbol: string().trim().min(1, "Escribe el símbolo").max(120, "Máximo 120 caracteres"),
  type: string().trim().min(1, "Escribe el tipo").max(40, "Máximo 40 caracteres"),
  length: z
    .number({ invalid_type_error: "Escribe el largo" })
    .gt(0, "Debe ser mayor a 0")
    .max(2000, "Máximo 2000 cm"),
  width: z
    .number({ invalid_type_error: "Escribe el ancho" })
    .gt(0, "Debe ser mayor a 0")
    .max(1000, "Máximo 1000 cm"),
  weight: z.number({ invalid_type_error: "Escribe el peso" }).gt(0, "Debe ser mayor a 0"),
  r1: optionalCm,
  r2: optionalCm,
  r3: optionalCm,
  flute: string().min(1, "Elige la flauta"),
  liner: string().min(1, "Elige el liner"),
  ect: z
    .number({ invalid_type_error: "Escribe el ECT" })
    .int("Solo números enteros")
    .min(1, "Debe ser mayor a 0")
    .max(200, "Máximo 200"),
  treatment: z.boolean(),
  inks: z.array(string()).max(4, "Máximo 4 tintas"),
  pdf: z
    .custom<FileList | undefined>()
    .refine((files) => !files?.[0] || files[0].type === "application/pdf", "Solo archivos PDF")
    .refine((files) => !files?.[0] || files[0].size <= 10 * 1024 * 1024, "Máximo 10 MB"),
});

export type BoxFormValues = z.infer<typeof boxFormSchema>;

// ------------------------------------------------------------ láminas

const intField = (label: string, min: number, max: number) =>
  z
    .number({ invalid_type_error: `Escribe ${label}` })
    .int("Solo números enteros")
    .min(min, `Mínimo ${min}`)
    .max(max, `Máximo ${max}`);

export const sheetFormSchema = object({
  roll_width: intField("el ancho", 1, 400),
  speed: intField("la velocidad", 1, 1000),
  ect: z.array(z.number().int().min(1).max(200)).min(1, "Elige al menos un ECT"),
  p1: intField("el gramaje", 0, 1000),
  p2: intField("el gramaje", 0, 1000),
  p3: intField("el gramaje", 0, 1000),
  grams: z.number({ invalid_type_error: "Escribe el gramaje total" }).min(0, "No puede ser negativo"),
  description: string().max(500, "Máximo 500 caracteres"),
  available_meters: z.preprocess(
    (v) => (typeof v === "number" && Number.isNaN(v) ? 0 : v),
    z.number().int("Solo metros enteros").min(0, "No puede ser negativo")
  ),
  boxes: z.array(string()),
});

export type SheetFormValues = z.infer<typeof sheetFormSchema>;

/** Un campo numérico vacío es "no se capturó" (null), no cero. */
const emptyToNull = (value: unknown) =>
  value === "" || value === null || value === undefined ? null : Number(value);

const pieces = z
  .number({ invalid_type_error: "Escribe un número" })
  .int("Deben ser piezas completas")
  .min(0, "No puede ser negativo")
  .max(10_000_000, "Es demasiado grande");

const optionalMoment = z.string().transform((value) => value || null);

/** Corrugadora · captura de producción real de una corrida. */
export const productionSchema = z
  .object({
    items: z.array(
      z.object({
        arapack_lot: z.string(),
        good_quantity: z
          .union([z.string(), z.number()])
          .transform(emptyToNull)
          .refine((value) => value !== null, "Escribe cuántas salieron")
          .pipe(pieces),
        scrap_quantity: z.union([z.string(), z.number()]).transform(emptyToNull).pipe(pieces.nullable()),
      })
    ),
    actual_meters: z
      .union([z.string(), z.number()])
      .transform(emptyToNull)
      .pipe(
        z
          .number({ invalid_type_error: "Escribe un número" })
          .positive("Debe ser mayor a 0")
          .max(1_000_000, "Es demasiado grande")
          .nullable()
      ),
    actual_start: optionalMoment,
    actual_end: optionalMoment,
    notes: z.string().max(500, "Máximo 500 caracteres"),
  })
  .refine((v) => !v.actual_start || !v.actual_end || v.actual_end > v.actual_start, {
    path: ["actual_end"],
    message: "Debe ser después del inicio",
  });
