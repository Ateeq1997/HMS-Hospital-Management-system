import { createHmac, timingSafeEqual } from "crypto";
import type { SessionUser } from "@/lib/types";

export const SESSION_COOKIE = "hms_session";

const AUTH_SECRET = process.env.AUTH_SECRET ?? "careaxis-local-secret";

function signPayload(payload: string) {
  return createHmac("sha256", AUTH_SECRET).update(payload).digest("base64url");
}

export function createSessionToken(user: SessionUser) {
  const payload = Buffer.from(JSON.stringify(user)).toString("base64url");
  const signature = signPayload(payload);
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string | undefined) {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expectedSig = signPayload(payload);
  const valid = timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig));
  if (!valid) return null;

  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as SessionUser;
  } catch {
    return null;
  }
}
