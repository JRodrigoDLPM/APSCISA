import { NextResponse } from "next/server";

import { createTrabajoSchema } from "@/modules/trabajos/trabajo.schema";
import { createTrabajo, listTrabajos } from "@/modules/trabajos/trabajo.service";
import { toErrorResponse } from "@/modules/shared/api-error";

export const runtime = "nodejs";

export async function GET() {
  try {
    const trabajos = await listTrabajos();
    return NextResponse.json({ data: trabajos }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error, "Failed to list trabajos.");
  }
}

export async function POST(request: Request) {
  try {
    const payload = createTrabajoSchema.parse(await request.json());
    const trabajo = await createTrabajo(payload);
    return NextResponse.json({ data: trabajo }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error, "Failed to create trabajo.");
  }
}
