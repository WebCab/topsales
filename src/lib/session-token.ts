import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "default_development_secret_key_32_chars_min!!"
);

export const AUTH_COOKIE_NAME = "topsales_auth_token";

export interface SessionPayload {
  userId: string;
  email: string;
  role: "customer" | "admin";
  name: string;
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_SECRET);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return {
      userId: payload.userId as string,
      email: payload.email as string,
      role: payload.role as "customer" | "admin",
      name: payload.name as string,
    };
  } catch {
    return null;
  }
}
