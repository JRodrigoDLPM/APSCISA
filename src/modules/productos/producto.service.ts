import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type { CreateProductoInput, UpdateProductoInput } from "@/modules/productos/producto.schema";
import { ServiceError } from "@/modules/shared/service-error";

function normalizeProductoData(input: Partial<CreateProductoInput>) {
  return {
    ...input,
    descripcion: input.descripcion ?? null,
    categoria_id: input.categoria_id ?? null,
  };
}

export async function listProductos() {
  return prisma.productos.findMany({
    orderBy: { id: "asc" },
  });
}

export async function createProducto(input: CreateProductoInput) {
  try {
    return await prisma.productos.create({
      data: normalizeProductoData(input),
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      throw new ServiceError("INVALID_CATEGORIA", "Provided categoria_id does not exist.", 400);
    }
    throw error;
  }
}

export async function updateProducto(id: number, input: UpdateProductoInput) {
  try {
    return await prisma.productos.update({
      where: { id },
      data: normalizeProductoData(input),
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw new ServiceError("PRODUCTO_NOT_FOUND", "Producto not found.", 404);
      }
      if (error.code === "P2003") {
        throw new ServiceError("INVALID_CATEGORIA", "Provided categoria_id does not exist.", 400);
      }
    }
    throw error;
  }
}

export async function deleteProducto(id: number) {
  try {
    return await prisma.productos.delete({
      where: { id },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw new ServiceError("PRODUCTO_NOT_FOUND", "Producto not found.", 404);
      }
      if (error.code === "P2003") {
        throw new ServiceError(
          "PRODUCTO_IN_USE",
          "Producto cannot be deleted because it is referenced by other records.",
          409,
        );
      }
    }
    throw error;
  }
}
