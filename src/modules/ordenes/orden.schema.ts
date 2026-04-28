import { z } from "zod";

export const ordenIdSchema = z.coerce.number().int().positive();

export const estadoOrdenSchema = z.enum(["CREADA", "EN_PROCESO", "COMPLETADA", "CANCELADA"]);

export const createOrdenSchema = z.object({
  usuario_id: z.coerce.number().int().positive(),
  items: z
    .array(
      z.object({
        producto_id: z.coerce.number().int().positive(),
        cantidad: z.coerce.number().int().positive(),
      }),
    )
    .min(1, "At least one item is required."),
});

export const updateOrdenStatusSchema = z.object({
  estado: estadoOrdenSchema,
});

export type CreateOrdenInput = z.infer<typeof createOrdenSchema>;
export type UpdateOrdenStatusInput = z.infer<typeof updateOrdenStatusSchema>;
