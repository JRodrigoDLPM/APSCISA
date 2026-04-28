import { z } from "zod";

export const categoriaIdSchema = z.coerce.number().int().positive();

export const createCategoriaSchema = z.object({
  nombre: z.string().min(2).max(100),
});

export const updateCategoriaSchema = createCategoriaSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "At least one field must be provided.",
);

export type CreateCategoriaInput = z.infer<typeof createCategoriaSchema>;
export type UpdateCategoriaInput = z.infer<typeof updateCategoriaSchema>;
