import { prisma } from "@/lib/prisma";
import type { CreateTrabajoInput, UpdateTrabajoInput } from "@/modules/trabajos/trabajo.schema";
import { ServiceError } from "@/modules/shared/service-error";

async function assertClienteExists(clienteId: number) {
  const cliente = await prisma.clientes.findUnique({
    where: { id: clienteId },
    select: { id: true },
  });

  if (!cliente) {
    throw new ServiceError("CLIENTE_NOT_FOUND", "Cliente not found.", 404);
  }
}

async function assertActivoRelation(activoId: number | null | undefined, clienteId: number) {
  if (!activoId) {
    return;
  }

  const activo = await prisma.cliente_activos.findUnique({
    where: { id: activoId },
    select: { id: true, cliente_id: true },
  });

  if (!activo) {
    throw new ServiceError("ACTIVO_NOT_FOUND", "ClienteActivo not found.", 404);
  }

  if (activo.cliente_id !== clienteId) {
    throw new ServiceError(
      "ACTIVO_CLIENTE_MISMATCH",
      "ClienteActivo does not belong to the provided cliente.",
      400,
    );
  }
}

function normalizeTrabajoData(input: Partial<CreateTrabajoInput>) {
  return {
    ...input,
    activo_id: input.activo_id ?? null,
    tipo: input.tipo ?? null,
    estado: input.estado ?? null,
    fecha_ingreso: input.fecha_ingreso ?? null,
    fecha_entrega: input.fecha_entrega ?? null,
    descripcion: input.descripcion ?? null,
  };
}

export async function listTrabajos() {
  return prisma.trabajos.findMany({
    orderBy: { id: "desc" },
    include: {
      clientes: true,
      cliente_activos: true,
    },
  });
}

export async function createTrabajo(input: CreateTrabajoInput) {
  await assertClienteExists(input.cliente_id);
  await assertActivoRelation(input.activo_id, input.cliente_id);

  return prisma.trabajos.create({
    data: normalizeTrabajoData(input),
    include: {
      clientes: true,
      cliente_activos: true,
    },
  });
}

export async function updateTrabajo(id: number, input: UpdateTrabajoInput) {
  const existing = await prisma.trabajos.findUnique({
    where: { id },
    select: { id: true, cliente_id: true },
  });

  if (!existing) {
    throw new ServiceError("TRABAJO_NOT_FOUND", "Trabajo not found.", 404);
  }

  const resolvedClienteId = input.cliente_id ?? existing.cliente_id;
  await assertClienteExists(resolvedClienteId);
  await assertActivoRelation(input.activo_id, resolvedClienteId);

  return prisma.trabajos.update({
    where: { id },
    data: normalizeTrabajoData(input),
    include: {
      clientes: true,
      cliente_activos: true,
    },
  });
}

export async function deleteTrabajo(id: number) {
  const existing = await prisma.trabajos.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    throw new ServiceError("TRABAJO_NOT_FOUND", "Trabajo not found.", 404);
  }

  await prisma.trabajos.delete({
    where: { id },
  });
}
