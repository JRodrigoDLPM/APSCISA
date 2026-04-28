import { NextResponse } from "next/server";

import { categoriaIdSchema, updateCategoriaSchema } from "@/modules/categorias/categoria.schema";
import { deleteCategoria, updateCategoria } from "@/modules/categorias/categoria.service";
import { toErrorResponse } from "@/modules/shared/api-error";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = categoriaIdSchema.parse(rawId);
    const payload = updateCategoriaSchema.parse(await request.json());

    const categoria = await updateCategoria(id, payload);
    return NextResponse.json({ data: categoria }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to update categoria.");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = categoriaIdSchema.parse(rawId);

    await deleteCategoria(id);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to delete categoria.");
  }
}
