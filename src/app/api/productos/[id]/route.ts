import { NextResponse } from "next/server";

import { deleteProducto, updateProducto } from "@/modules/productos/producto.service";
import { productoIdSchema, updateProductoSchema } from "@/modules/productos/producto.schema";
import { toErrorResponse } from "@/modules/shared/api-error";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = productoIdSchema.parse(rawId);
    const payload = updateProductoSchema.parse(await request.json());

    const producto = await updateProducto(id, payload);
    return NextResponse.json({ data: producto }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to update producto.");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = productoIdSchema.parse(rawId);

    await deleteProducto(id);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to delete producto.");
  }
}
