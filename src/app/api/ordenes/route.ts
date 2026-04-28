import { NextResponse } from "next/server";

import { createOrdenSchema } from "@/modules/ordenes/orden.schema";
import { createOrden, getOrdenes } from "@/modules/ordenes/orden.service";
import { toErrorResponse } from "@/modules/shared/api-error";

export const runtime = "nodejs";

export async function GET() {
  try {
    const ordenes = await getOrdenes();
    return NextResponse.json({ data: ordenes }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to fetch ordenes.");
  }
}

export async function POST(request: Request) {
  try {
    const payload = createOrdenSchema.parse(await request.json());
    const orden = await createOrden(payload);

    return NextResponse.json({ data: orden }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error, "Failed to create orden.");
  }
}
