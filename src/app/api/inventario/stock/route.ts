import { NextResponse } from "next/server";

import { inventarioStockFilterSchema } from "@/modules/inventario/inventario.schema";
import { getCurrentStock } from "@/modules/inventario/inventario.service";
import { toErrorResponse } from "@/modules/shared/api-error";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const filters = inventarioStockFilterSchema.parse({
      producto_id: url.searchParams.get("producto_id") ?? undefined,
      categoria_id: url.searchParams.get("categoria_id") ?? undefined,
      activo: url.searchParams.get("activo") ?? undefined,
      destacado: url.searchParams.get("destacado") ?? undefined,
    });

    const stock = await getCurrentStock(filters);
    return NextResponse.json({ data: stock }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to get current stock.");
  }
}
