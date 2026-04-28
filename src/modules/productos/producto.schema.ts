import { z } from "zod";

export const productoIdSchema = z.coerce.number().int().positive();

const precioSchema = z.coerce.number().positive().refine((value) => Number.isFinite(value), {
  message: "Precio must be a valid number.",
});

export const createProductoSchema = z.object({
  nombre: z.string().min(2).max(150),
  descripcion: z.string().max(2000).optional().nullable(),
  precio: precioSchema,
  activo: z.boolean().optional(),
  destacado: z.boolean().optional(),
  categoria_id: z.coerce.number().int().positive().optional().nullable(),
});

export const updateProductoSchema = createProductoSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "At least one field must be provided.",
);

export type CreateProductoInput = z.infer<typeof createProductoSchema>;
export type UpdateProductoInput = z.infer<typeof updateProductoSchema>;
