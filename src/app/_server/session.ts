/**
 * Transporte web de sesión en servidor mediante cookie HTTP-only `mes_session`
 * (E6-D13, E6-D14, E6-D15).
 *
 * - Token opaco sin datos personales ni permisos.
 * - `HttpOnly: true`, `SameSite: "lax"`, `Path: "/"`, host-only (sin `domain`).
 * - `Secure: true` en producción.
 * - `Expires` alineado al vencimiento real persistido (8 h absolutas).
 * - Nunca escribir cookies durante render de Server Components; solo en Server Actions.
 */
import { cookies } from "next/headers";
import { SESSION_TTL_MS } from "@/modules/identity/adapters/outbound/prisma-session-service";

export const SESSION_COOKIE_NAME = "mes_session";

export interface SessionCookieOptions {
  readonly httpOnly: true;
  readonly secure: boolean;
  readonly sameSite: "lax";
  readonly path: "/";
  readonly expires: Date;
}

export function computeSessionExpiresAt(issuedAt: Date): Date {
  return new Date(issuedAt.getTime() + SESSION_TTL_MS);
}

export function buildSessionCookieOptions(
  expiresAt: Date,
  isProduction: boolean = process.env.NODE_ENV === "production",
): SessionCookieOptions {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt.getTime()),
  };
}

export function buildClearSessionCookieOptions(
  isProduction: boolean = process.env.NODE_ENV === "production",
): SessionCookieOptions {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  };
}

export async function readSessionToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (typeof raw !== "string") {
    return null;
  }
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function setSessionCookie(sessionId: string, issuedAt: Date): Promise<void> {
  const cookieStore = await cookies();
  const expiresAt = computeSessionExpiresAt(issuedAt);
  cookieStore.set(SESSION_COOKIE_NAME, sessionId, buildSessionCookieOptions(expiresAt));
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", buildClearSessionCookieOptions());
}
