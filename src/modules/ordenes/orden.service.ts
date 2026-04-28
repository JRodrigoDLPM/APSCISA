import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type { CreateOrdenInput } from "@/modules/ordenes/orden.schema";
import { ServiceError } from "@/modules/shared/service-error";

export async function createOrden(input: CreateOrdenInput) {
  const productoIds = [...new Set(input.items.map((item) => item.producto_id))];

  return prisma.$transaction(async (tx) => {
    const usuario = await tx.usuarios.findUnique({
      where: { id: input.usuario_id },
      select: { id: true },
    });

    if (!usuario) {
      throw new ServiceError("USUARIO_NOT_FOUND", "Usuario not found.", 404);
    }

    const productos = await tx.productos.findMany({
      where: {
        id: { in: productoIds },
      },
      select: {
        id: true,
        precio: true,
      },
    });

    if (productos.length !== productoIds.length) {
      throw new ServiceError("PRODUCTO_NOT_FOUND", "One or more productos do not exist.", 404);
    }

    const precioByProductoId = new Map(productos.map((producto) => [producto.id, producto.precio]));

    const normalizedItems = input.items.map((item) => {
      const precioUnitario = precioByProductoId.get(item.producto_id);

      if (!precioUnitario) {
        throw new ServiceError("PRODUCTO_NOT_FOUND", "One or more productos do not exist.", 404);
      }

      const subtotal = precioUnitario.mul(item.cantidad);

      return {
        producto_id: item.producto_id,
        cantidad: item.cantidad,
        precio_unitario: precioUnitario,
        subtotal,
      };
    });

    const total = normalizedItems.reduce(
      (accumulator, item) => accumulator.add(item.subtotal),
      new Prisma.Decimal(0),
    );

    const orden = await tx.ordenes.create({
      data: {
        usuario_id: input.usuario_id,
        estado: "CREADA",
        total,
        orden_items: {
          create: normalizedItems,
        },
      },
      include: {
        orden_items: true,
      },
    });

    await tx.orden_historial.create({
      data: {
        orden_id: orden.id,
        estado: "CREADA",
      },
    });

    const updatedOrden = await tx.ordenes.findUnique({
      where: { id: ordenId },
      include: {
        orden_items: true,
        orden_historial: {
          orderBy: { fecha: "asc" },
        },
      },
    });

    if (!updatedOrden) {
      throw new ServiceError("ORDEN_NOT_FOUND", "Orden not found.", 404);
    }

    return updatedOrden;
  });
}

export async function getOrdenes() {
  return prisma.ordenes.findMany({
    orderBy: { id: "desc" },
    include: {
      orden_items: true,
      orden_historial: {
        orderBy: { fecha: "asc" },
      },
    },
  });
}

export async function updateOrdenStatus(ordenId: number, estado: "CREADA" | "EN_PROCESO" | "COMPLETADA" | "CANCELADA") {
  return prisma.$transaction(async (tx) => {
    const existingOrden = await tx.ordenes.findUnique({
      where: { id: ordenId },
      select: {
        id: true,
        estado: true,
        usuario_id: true,
      },
    });

    if (!existingOrden) {
      throw new ServiceError("ORDEN_NOT_FOUND", "Orden not found.", 404);
    }

    if (existingOrden.estado === estado) {
      return tx.ordenes.findUnique({
        where: { id: ordenId },
        include: {
          orden_items: true,
          orden_historial: {
            orderBy: { fecha: "asc" },
          },
        },
      });
    }

    const orden = await tx.ordenes.update({
      where: { id: ordenId },
      data: { estado },
      include: {
        orden_items: true,
        orden_historial: {
          orderBy: { fecha: "asc" },
        },
      },
    });

    await tx.orden_historial.create({
      data: {
        orden_id: ordenId,
        estado,
      },
    });

    if (estado === "COMPLETADA") {
      let cliente = await tx.clientes.findFirst({
        where: {
          usuario_id: existingOrden.usuario_id,
        },
        orderBy: { id: "asc" },
      });

      if (!cliente) {
        const usuario = await tx.usuarios.findUnique({
          where: { id: existingOrden.usuario_id },
          select: {
            id: true,
            nombre: true,
          },
        });

        if (!usuario) {
          throw new ServiceError("USUARIO_NOT_FOUND", "Usuario not found for this orden.", 404);
        }

        cliente = await tx.clientes.create({
          data: {
            usuario_id: usuario.id,
            nombre_contacto: usuario.nombre ?? null,
          },
        });
      }

      for (const item of orden.orden_items) {
        const existingActivo = await tx.cliente_activos.findFirst({
          where: {
            cliente_id: cliente.id,
            producto_id: item.producto_id,
          },
          orderBy: { id: "asc" },
        });

        if (!existingActivo) {
          await tx.cliente_activos.create({
            data: {
              cliente_id: cliente.id,
              producto_id: item.producto_id,
              cantidad: item.cantidad,
              estado: "ACTIVO",
              ultimo_servicio: new Date(),
            },
          });
          continue;
        }

        await tx.cliente_activos.update({
          where: { id: existingActivo.id },
          data: {
            cantidad: existingActivo.cantidad + item.cantidad,
            ultimo_servicio: new Date(),
          },
        });
      }
    }

    return orden;
  });
}
