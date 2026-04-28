import { NextResponse } from "next/server";

import { createClienteActivoSchema } from "@/modules/cliente-activos/cliente-activo.schema";
import { createClienteActivo, listClienteActivos } from "@/modules/cliente-activos/cliente-activo.service";
import { toErrorResponse } from "@/modules/shared/api-error";

export const runtime = "nodejs";

export async function GET() {
  try {
    const activos = await listClienteActivos();
    return NextResponse.json({ data: activos }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to list cliente_activos.");
  }
}

export async function POST(request: Request) {
  try {
    const payload = createClienteActivoSchema.parse(await request.json());
    const activo = await createClienteActivo(payload);

    return NextResponse.json({ data: activo }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error, "Failed to create cliente_activo.");
  }
}
