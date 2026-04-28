import { NextResponse } from "next/server";

import { createProductoSchema } from "@/modules/productos/producto.schema";
import { createProducto, listProductos } from "@/modules/productos/producto.service";
import { toErrorResponse } from "@/modules/shared/api-error";

export const runtime = "nodejs";

export async function GET() {
  try {
    const productos = await listProductos();
    return NextResponse.json({ data: productos }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to list productos.");
  }
}

export async function POST(request: Request) {
  try {
    const payload = createProductoSchema.parse(await request.json());
    const producto = await createProducto(payload);
    return NextResponse.json({ data: producto }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error, "Failed to create producto.");
  }
}
