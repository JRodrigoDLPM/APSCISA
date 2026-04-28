import { NextResponse } from "next/server";

import { ordenIdSchema, updateOrdenStatusSchema } from "@/modules/ordenes/orden.schema";
import { updateOrdenStatus } from "@/modules/ordenes/orden.service";
import { toErrorResponse } from "@/modules/shared/api-error";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = ordenIdSchema.parse(rawId);
    const payload = updateOrdenStatusSchema.parse(await request.json());

    const orden = await updateOrdenStatus(id, payload.estado);
    return NextResponse.json({ data: orden }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to update orden status.");
  }
}
