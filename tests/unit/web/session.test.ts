import { describe, expect, it } from "vitest";
import {
  SESSION_COOKIE_NAME,
  buildClearSessionCookieOptions,
  buildSessionCookieOptions,
  computeSessionExpiresAt,
} from "@/app/_server/session";
import { SESSION_TTL_MS } from "@/modules/identity/adapters/outbound/prisma-session-service";

describe("web session cookie helpers (E6)", () => {
  it("usa el nombre oficial mes_session y expiración exacta de 8 horas", () => {
    expect(SESSION_COOKIE_NAME).toBe("mes_session");
    const issuedAt = new Date("2026-12-18T12:00:00.000Z");
    const expiresAt = computeSessionExpiresAt(issuedAt);
    expect(expiresAt.getTime() - issuedAt.getTime()).toBe(SESSION_TTL_MS);
    expect(expiresAt.toISOString()).toBe("2026-12-18T20:00:00.000Z");
  });

  it("construye atributos de cookie seguros host-only según E6-D14", () => {
    const expiresAt = new Date("2026-12-18T20:00:00.000Z");
    const prodOptions = buildSessionCookieOptions(expiresAt, true);
    const devOptions = buildSessionCookieOptions(expiresAt, false);

    expect(prodOptions).toEqual({
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
    });
    expect("domain" in prodOptions).toBe(false);
    expect(devOptions.secure).toBe(false);
    expect(devOptions.httpOnly).toBe(true);
    expect(devOptions.sameSite).toBe("lax");
    expect(devOptions.path).toBe("/");
  });

  it("construye opciones de eliminación de cookie con vencimiento en época 0", () => {
    const clearOpts = buildClearSessionCookieOptions(true);
    expect(clearOpts.httpOnly).toBe(true);
    expect(clearOpts.secure).toBe(true);
    expect(clearOpts.sameSite).toBe("lax");
    expect(clearOpts.path).toBe("/");
    expect(clearOpts.expires.getTime()).toBe(0);
  });
});
