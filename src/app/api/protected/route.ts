import { NextResponse } from "next/server";
import { headers } from "next/headers";

export const runtime = "nodejs";

export async function GET() {
  const requestHeaders = await headers();

  return NextResponse.json({
    message: "Protected route access granted.",
    user: {
      id: requestHeaders.get("x-user-id"),
      role: requestHeaders.get("x-user-role"),
    },
  });
}
