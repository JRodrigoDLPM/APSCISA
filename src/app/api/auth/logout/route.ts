import { NextResponse } from "next/server";

import { clearAuthCookie } from "@/modules/auth/auth.cookies";

export const runtime = "nodejs";

export async function POST() {
  const response = NextResponse.json({ success: true }, { status: 200 });
  clearAuthCookie(response);

  return response;
}
