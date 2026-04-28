import { NextResponse } from "next/server";

import { createCategoriaSchema } from "@/modules/categorias/categoria.schema";
import { createCategoria, listCategorias } from "@/modules/categorias/categoria.service";
import { toErrorResponse } from "@/modules/shared/api-error";

export const runtime = "nodejs";

export async function GET() {
  try {
    const categorias = await listCategorias();
    return NextResponse.json({ data: categorias }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to list categorias.");
  }
}

export async function POST(request: Request) {
  try {
    const payload = createCategoriaSchema.parse(await request.json());
    const categoria = await createCategoria(payload);
    return NextResponse.json({ data: categoria }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error, "Failed to create categoria.");
  }
}
