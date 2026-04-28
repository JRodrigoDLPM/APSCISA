import { z } from "zod";

export const clienteIdSchema = z.coerce.number().int().positive();

const optionalTrimmedString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => (value === "" ? undefined : value));

export const createClienteSchema = z.object({
  nombre_empresa: optionalTrimmedString(150),
  telefono: optionalTrimmedString(50),
  direccion: optionalTrimmedString(255),
  nombre_contacto: optionalTrimmedString(150),
  usuario_id: z.coerce.number().int().positive().optional().nullable(),
});

export const updateClienteSchema = createClienteSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "At least one field must be provided.",
);

export type CreateClienteInput = z.infer<typeof createClienteSchema>;
export type UpdateClienteInput = z.infer<typeof updateClienteSchema>;
