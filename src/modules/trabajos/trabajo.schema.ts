import { z } from "zod";

export const trabajoIdSchema = z.coerce.number().int().positive();

const nullableDateInput = z
  .union([z.string().datetime(), z.date()])
  .optional()
  .nullable()
  .transform((value) => {
    if (!value) {
      return null;
    }

    return value instanceof Date ? value : new Date(value);
  });

export const createTrabajoSchema = z.object({
  cliente_id: z.coerce.number().int().positive(),
  activo_id: z.coerce.number().int().positive().optional().nullable(),
  tipo: z.string().max(100).optional().nullable(),
  estado: z.string().max(50).optional().nullable(),
  fecha_ingreso: nullableDateInput,
  fecha_entrega: nullableDateInput,
  descripcion: z.string().max(4000).optional().nullable(),
});

export const updateTrabajoSchema = z
  .object({
    cliente_id: z.coerce.number().int().positive().optional(),
    activo_id: z.coerce.number().int().positive().optional().nullable(),
    tipo: z.string().max(100).optional().nullable(),
    estado: z.string().max(50).optional().nullable(),
    fecha_ingreso: nullableDateInput,
    fecha_entrega: nullableDateInput,
    descripcion: z.string().max(4000).optional().nullable(),
  })
  .refine((value) => Object.keys(value).length > 0, "At least one field must be provided.");

export type CreateTrabajoInput = z.infer<typeof createTrabajoSchema>;
export type UpdateTrabajoInput = z.infer<typeof updateTrabajoSchema>;
