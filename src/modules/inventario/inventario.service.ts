import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type {
  CreateInventarioMovimientoInput,
  InventarioMovimientosFilterInput,
  InventarioStockFilterInput,
} from "@/modules/inventario/inventario.schema";
import { ServiceError } from "@/modules/shared/service-error";

function movimientoSignedCantidad(tipo: "ENTRADA" | "SALIDA" | "AJUSTE", cantidad: number): number {
  if (tipo === "SALIDA") {
    return -cantidad;
  }

  return cantidad;
}

export async function createInventarioMovimiento(input: CreateInventarioMovimientoInput) {
  try {
    return await prisma.inventario_movimientos.create({
      data: {
        producto_id: input.producto_id,
        tipo: input.tipo,
        cantidad: input.cantidad,
        fecha: input.fecha,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      throw new ServiceError("PRODUCTO_NOT_FOUND", "Producto not found.", 404);
    }
    throw error;
  }
}

export async function listInventarioMovimientos(filters: InventarioMovimientosFilterInput) {
  return prisma.inventario_movimientos.findMany({
    where: {
      producto_id: filters.producto_id,
      tipo: filters.tipo,
    },
    orderBy: [{ fecha: "desc" }, { id: "desc" }],
    include: {
      productos: true,
    },
  });
}

export async function getCurrentStock(filters: InventarioStockFilterInput) {
  const productos = await prisma.productos.findMany({
    where: {
      id: filters.producto_id,
      categoria_id: filters.categoria_id,
      activo: filters.activo,
      destacado: filters.destacado,
    },
    select: {
      id: true,
      nombre: true,
      categoria_id: true,
      activo: true,
      destacado: true,
      precio: true,
      inventario_movimientos: {
        select: {
          tipo: true,
          cantidad: true,
        },
      },
    },
    orderBy: { id: "asc" },
  });

  return productos.map((producto) => {
    const stockActual = producto.inventario_movimientos.reduce((accumulator, movimiento) => {
      return accumulator + movimientoSignedCantidad(movimiento.tipo, movimiento.cantidad);
    }, 0);

    return {
      producto_id: producto.id,
      producto_nombre: producto.nombre,
      categoria_id: producto.categoria_id,
      activo: producto.activo,
      destacado: producto.destacado,
      stock_actual: stockActual,
      movimientos_count: producto.inventario_movimientos.length,
    };
  });
}
