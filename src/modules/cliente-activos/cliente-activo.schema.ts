import { z } from "zod";

export const clienteActivoIdSchema = z.coerce.number().int().positive();

export const estadoActivoSchema = z.enum(["ACTIVO", "EN_MANTENIMIENTO", "FUERA_DE_SERVICIO"]);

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

export const createClienteActivoSchema = z.object({
  cliente_id: z.coerce.number().int().positive(),
  producto_id: z.coerce.number().int().positive(),
  cantidad: z.coerce.number().int().positive(),
  ultimo_servicio: nullableDateInput,
  proximo_servicio: nullableDateInput,
  estado: estadoActivoSchema.optional(),
});

export const updateClienteActivoSchema = z
  .object({
    cantidad: z.coerce.number().int().positive().optional(),
    ultimo_servicio: nullableDateInput,
    proximo_servicio: nullableDateInput,
    estado: estadoActivoSchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, "At least one field must be provided.");

export type CreateClienteActivoInput = z.infer<typeof createClienteActivoSchema>;
export type UpdateClienteActivoInput = z.infer<typeof updateClienteActivoSchema>;
