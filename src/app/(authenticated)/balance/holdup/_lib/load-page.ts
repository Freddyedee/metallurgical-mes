/** Ejecuta un caso de uso desde una página y traduce el error a una respuesta segura. */
import { redirect } from "next/navigation";

import { isNextNavigationError, mapActionError } from "@/app/_server/action-error-mapper";
import { readSessionToken } from "@/app/_server/session";

export async function requireSessionId(): Promise<string> {
  const sessionId = await readSessionToken();
  if (!sessionId) {
    redirect("/login");
  }
  return sessionId;
}

export type PageLoad<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly code: string; readonly message: string };

export async function loadForPage<T>(work: () => Promise<T>): Promise<PageLoad<T>> {
  try {
    return { ok: true, data: await work() };
  } catch (error) {
    if (isNextNavigationError(error)) {
      throw error;
    }
    const mapped = mapActionError(error);
    if (mapped.code === "UNAUTHENTICATED") {
      redirect("/login");
    }
    return { ok: false, code: mapped.code, message: mapped.message };
  }
}
