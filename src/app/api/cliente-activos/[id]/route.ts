import { NextResponse } from "next/server";

import {
  clienteActivoIdSchema,
  updateClienteActivoSchema,
} from "@/modules/cliente-activos/cliente-activo.schema";
import { deleteClienteActivo, updateClienteActivo } from "@/modules/cliente-activos/cliente-activo.service";
import { toErrorResponse } from "@/modules/shared/api-error";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = clienteActivoIdSchema.parse(rawId);
    const payload = updateClienteActivoSchema.parse(await request.json());

    const activo = await updateClienteActivo(id, payload);
    return NextResponse.json({ data: activo }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to update cliente_activo.");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = clienteActivoIdSchema.parse(rawId);

    await deleteClienteActivo(id);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to delete cliente_activo.");
  }
}
