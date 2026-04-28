import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type { CreateCategoriaInput, UpdateCategoriaInput } from "@/modules/categorias/categoria.schema";
import { ServiceError } from "@/modules/shared/service-error";

export async function listCategorias() {
  return prisma.categorias.findMany({
    orderBy: { id: "asc" },
  });
}

export async function createCategoria(input: CreateCategoriaInput) {
  return prisma.categorias.create({
    data: {
      nombre: input.nombre,
    },
  });
}

export async function updateCategoria(id: number, input: UpdateCategoriaInput) {
  try {
    return await prisma.categorias.update({
      where: { id },
      data: input,
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      throw new ServiceError("CATEGORIA_NOT_FOUND", "Categoria not found.", 404);
    }
    throw error;
  }
}

export async function deleteCategoria(id: number) {
  try {
    return await prisma.categorias.delete({
      where: { id },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw new ServiceError("CATEGORIA_NOT_FOUND", "Categoria not found.", 404);
      }
      if (error.code === "P2003") {
        throw new ServiceError(
          "CATEGORIA_IN_USE",
          "Categoria cannot be deleted because it is referenced by other records.",
          409,
        );
      }
    }
    throw error;
  }
}
