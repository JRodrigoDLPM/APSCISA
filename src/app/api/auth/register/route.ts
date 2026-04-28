import { NextResponse } from "next/server";

import { signSessionToken } from "@/lib/auth/jwt";
import { registerSchema } from "@/modules/auth/auth.schema";
import { setAuthCookie } from "@/modules/auth/auth.cookies";
import { registerUser } from "@/modules/auth/auth.service";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    const user = await registerUser(parsed.data);
    const token = await signSessionToken(user);

    const response = NextResponse.json(
      {
        user,
      },
      { status: 201 },
    );

    setAuthCookie(response, token);

    return response;
  } catch (error) {
    if (error instanceof Error && error.message === "ACCOUNT_ALREADY_EXISTS") {
      return NextResponse.json({ error: "Account already exists." }, { status: 409 });
    }

    console.error("Register failed:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
