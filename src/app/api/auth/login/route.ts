import { NextResponse } from "next/server";

import { signSessionToken } from "@/lib/auth/jwt";
import { setAuthCookie } from "@/modules/auth/auth.cookies";
import { loginSchema } from "@/modules/auth/auth.schema";
import { loginUser } from "@/modules/auth/auth.service";

export const runtime = "nodejs";

const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 60_000;

type LoginAttemptState = {
  count: number;
  firstAttemptAt: number;
};

const loginAttemptsByIp = new Map<string, LoginAttemptState>();

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  return request.headers.get("x-real-ip") || "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const currentState = loginAttemptsByIp.get(ip);

  if (!currentState) {
    return false;
  }

  if (now - currentState.firstAttemptAt >= LOGIN_WINDOW_MS) {
    loginAttemptsByIp.delete(ip);
    return false;
  }

  return currentState.count >= MAX_LOGIN_ATTEMPTS;
}

function trackFailedAttempt(ip: string): void {
  const now = Date.now();
  const currentState = loginAttemptsByIp.get(ip);

  if (!currentState || now - currentState.firstAttemptAt >= LOGIN_WINDOW_MS) {
    loginAttemptsByIp.set(ip, { count: 1, firstAttemptAt: now });
    return;
  }

  loginAttemptsByIp.set(ip, {
    ...currentState,
    count: currentState.count + 1,
  });
}

function clearAttempts(ip: string): void {
  loginAttemptsByIp.delete(ip);
}

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);

    if (isRateLimited(clientIp)) {
      return NextResponse.json({ error: "Too many login attempts. Try again later." }, { status: 429 });
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    const user = await loginUser(parsed.data);
    const token = await signSessionToken(user);
    clearAttempts(clientIp);

    const response = NextResponse.json({ user }, { status: 200 });
    setAuthCookie(response, token);

    return response;
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_CREDENTIALS") {
      const clientIp = getClientIp(request);
      trackFailedAttempt(clientIp);
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    console.error("Login failed:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
