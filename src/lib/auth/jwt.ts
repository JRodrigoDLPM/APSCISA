import { SignJWT, jwtVerify } from "jose";

import type { JwtSessionPayload, SessionUser } from "@/modules/auth/auth.types";
import { SESSION_TTL_SECONDS } from "@/lib/auth/constants";

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("Missing JWT_SECRET environment variable.");
  }

  return new TextEncoder().encode(secret);
}

export async function signSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<JwtSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      algorithms: ["HS256"],
      typ: "JWT",
      maxTokenAge: `${SESSION_TTL_SECONDS}s`,
    });

    if (typeof payload.sub !== "string" || (payload.role !== "ADMIN" && payload.role !== "CLIENTE")) {
      return null;
    }

    return {
      sub: payload.sub,
      role: payload.role,
    };
  } catch {
    return null;
  }
}
