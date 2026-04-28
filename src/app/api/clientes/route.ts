import { NextResponse } from "next/server";

import { createClienteSchema } from "@/modules/clientes/cliente.schema";
import { createCliente, listClientes } from "@/modules/clientes/cliente.service";
import { toErrorResponse } from "@/modules/shared/api-error";

export const runtime = "nodejs";

export async function GET() {
  try {
    const clientes = await listClientes();
    return NextResponse.json({ data: clientes }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to list clientes.");
  }
}

export async function POST(request: Request) {
  try {
    const payload = createClienteSchema.parse(await request.json());
    const cliente = await createCliente(payload);
    return NextResponse.json({ data: cliente }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error, "Failed to create cliente.");
  }
}
