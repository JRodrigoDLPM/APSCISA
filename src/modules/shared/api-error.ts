import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { ServiceError } from "@/modules/shared/service-error";

export function toErrorResponse(error: unknown, fallbackMessage: string): NextResponse {
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        details: error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  if (error instanceof ServiceError) {
    return NextResponse.json({ error: error.message, code: error.code }, { status: error.status });
  }

  console.error(fallbackMessage, error);
  return NextResponse.json({ error: "Internal server error." }, { status: 500 });
}
