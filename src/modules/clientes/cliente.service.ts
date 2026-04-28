import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type { CreateClienteInput, UpdateClienteInput } from "@/modules/clientes/cliente.schema";
import { ServiceError } from "@/modules/shared/service-error";

function normalizeClienteData(input: Partial<CreateClienteInput>) {
  return {
    ...input,
    nombre_empresa: input.nombre_empresa ?? null,
    telefono: input.telefono ?? null,
    direccion: input.direccion ?? null,
    nombre_contacto: input.nombre_contacto ?? null,
    usuario_id: input.usuario_id ?? null,
  };
}

export async function listClientes() {
  return prisma.clientes.findMany({
    orderBy: { id: "asc" },
  });
}

export async function createCliente(input: CreateClienteInput) {
  try {
    return await prisma.clientes.create({
      data: normalizeClienteData(input),
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      throw new ServiceError("INVALID_USUARIO", "Provided usuario_id does not exist.", 400);
    }
    throw error;
  }
}

export async function updateCliente(id: number, input: UpdateClienteInput) {
  try {
    return await prisma.clientes.update({
      where: { id },
      data: normalizeClienteData(input),
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw new ServiceError("CLIENTE_NOT_FOUND", "Cliente not found.", 404);
      }
      if (error.code === "P2003") {
        throw new ServiceError("INVALID_USUARIO", "Provided usuario_id does not exist.", 400);
      }
    }
    throw error;
  }
}

export async function deleteCliente(id: number) {
  try {
    return await prisma.clientes.delete({
      where: { id },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw new ServiceError("CLIENTE_NOT_FOUND", "Cliente not found.", 404);
      }
      if (error.code === "P2003") {
        throw new ServiceError(
          "CLIENTE_IN_USE",
          "Cliente cannot be deleted because it is referenced by other records.",
          409,
        );
      }
    }
    throw error;
  }
}
