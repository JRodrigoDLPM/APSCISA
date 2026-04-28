import { NextResponse } from "next/server";

import { clienteIdSchema, updateClienteSchema } from "@/modules/clientes/cliente.schema";
import { deleteCliente, updateCliente } from "@/modules/clientes/cliente.service";
import { toErrorResponse } from "@/modules/shared/api-error";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = clienteIdSchema.parse(rawId);
    const payload = updateClienteSchema.parse(await request.json());

    const cliente = await updateCliente(id, payload);
    return NextResponse.json({ data: cliente }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to update cliente.");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = clienteIdSchema.parse(rawId);

    await deleteCliente(id);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to delete cliente.");
  }
}
