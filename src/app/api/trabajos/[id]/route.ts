import { NextResponse } from "next/server";

import { trabajoIdSchema, updateTrabajoSchema } from "@/modules/trabajos/trabajo.schema";
import { deleteTrabajo, updateTrabajo } from "@/modules/trabajos/trabajo.service";
import { toErrorResponse } from "@/modules/shared/api-error";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = trabajoIdSchema.parse(rawId);
    const payload = updateTrabajoSchema.parse(await request.json());

    const trabajo = await updateTrabajo(id, payload);
    return NextResponse.json({ data: trabajo }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to update trabajo.");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = trabajoIdSchema.parse(rawId);

    await deleteTrabajo(id);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to delete trabajo.");
  }
}
