import { z } from "zod";

export const tipoMovimientoSchema = z.enum(["ENTRADA", "SALIDA", "AJUSTE"]);

export const createInventarioMovimientoSchema = z.object({
  producto_id: z.coerce.number().int().positive(),
  tipo: tipoMovimientoSchema,
  cantidad: z.coerce.number().int().positive(),
  fecha: z
    .union([z.string().datetime(), z.date()])
    .optional()
    .transform((value) => {
      if (!value) {
        return undefined;
      }

      return value instanceof Date ? value : new Date(value);
    }),
});

const optionalIntQuery = z
  .string()
  .optional()
  .transform((value) => {
    if (!value) {
      return undefined;
    }

    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : Number.NaN;
  })
  .refine((value) => value === undefined || !Number.isNaN(value), "Must be a positive integer.");

const optionalBooleanQuery = z
  .string()
  .optional()
  .transform((value) => {
    if (!value) {
      return undefined;
    }

    if (value === "true") {
      return true;
    }

    if (value === "false") {
      return false;
    }

    return undefined;
  });

export const inventarioMovimientosFilterSchema = z.object({
  producto_id: optionalIntQuery,
  tipo: tipoMovimientoSchema.optional(),
});

export const inventarioStockFilterSchema = z.object({
  producto_id: optionalIntQuery,
  categoria_id: optionalIntQuery,
  activo: optionalBooleanQuery,
  destacado: optionalBooleanQuery,
});

export type CreateInventarioMovimientoInput = z.infer<typeof createInventarioMovimientoSchema>;
export type InventarioMovimientosFilterInput = z.infer<typeof inventarioMovimientosFilterSchema>;
export type InventarioStockFilterInput = z.infer<typeof inventarioStockFilterSchema>;
