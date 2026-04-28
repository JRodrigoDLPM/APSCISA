import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type {
  CreateClienteActivoInput,
  UpdateClienteActivoInput,
} from "@/modules/cliente-activos/cliente-activo.schema";
import { ServiceError } from "@/modules/shared/service-error";

function normalizeInput(input: Partial<CreateClienteActivoInput>) {
  return {
    ...input,
    ultimo_servicio: input.ultimo_servicio ?? null,
    proximo_servicio: input.proximo_servicio ?? null,
  };
}

export async function listClienteActivos() {
  return prisma.cliente_activos.findMany({
    orderBy: { id: "asc" },
    include: {
      clientes: true,
      productos: true,
    },
  });
}

export async function createClienteActivo(input: CreateClienteActivoInput) {
  try {
    const existing = await prisma.cliente_activos.findFirst({
      where: {
        cliente_id: input.cliente_id,
        producto_id: input.producto_id,
      },
    });

    if (existing) {
      return prisma.cliente_activos.update({
        where: { id: existing.id },
        data: {
          cantidad: existing.cantidad + input.cantidad,
          estado: input.estado ?? existing.estado,
          ultimo_servicio: input.ultimo_servicio ?? existing.ultimo_servicio,
          proximo_servicio: input.proximo_servicio ?? existing.proximo_servicio,
        },
      });
    }

    return prisma.cliente_activos.create({
      data: normalizeInput(input),
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      throw new ServiceError(
        "INVALID_RELATION",
        "Provided cliente_id or producto_id does not exist.",
        400,
      );
    }
    throw error;
  }
}

export async function updateClienteActivo(id: number, input: UpdateClienteActivoInput) {
  try {
    return await prisma.cliente_activos.update({
      where: { id },
      data: normalizeInput(input),
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      throw new ServiceError("CLIENTE_ACTIVO_NOT_FOUND", "ClienteActivo not found.", 404);
    }
    throw error;
  }
}

export async function deleteClienteActivo(id: number) {
  try {
    return await prisma.cliente_activos.delete({
      where: { id },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      throw new ServiceError("CLIENTE_ACTIVO_NOT_FOUND", "ClienteActivo not found.", 404);
    }
    throw error;
  }
}
