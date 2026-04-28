import { NextResponse } from "next/server";

import {
  createInventarioMovimientoSchema,
  inventarioMovimientosFilterSchema,
} from "@/modules/inventario/inventario.schema";
import { createInventarioMovimiento, listInventarioMovimientos } from "@/modules/inventario/inventario.service";
import { toErrorResponse } from "@/modules/shared/api-error";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const filters = inventarioMovimientosFilterSchema.parse({
      producto_id: url.searchParams.get("producto_id") ?? undefined,
      tipo: url.searchParams.get("tipo") ?? undefined,
    });

    const movimientos = await listInventarioMovimientos(filters);
    return NextResponse.json({ data: movimientos }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to list inventario movimientos.");
  }
}

export async function POST(request: Request) {
  try {
    const payload = createInventarioMovimientoSchema.parse(await request.json());
    const movimiento = await createInventarioMovimiento(payload);
    return NextResponse.json({ data: movimiento }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error, "Failed to create inventario movimiento.");
  }
}
