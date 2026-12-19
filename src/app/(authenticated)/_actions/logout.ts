"use server";

import { redirect } from "next/navigation";
import { isNextNavigationError, mapActionError } from "@/app/_server/action-error-mapper";
import { isForbiddenError, isUnauthenticatedError } from "@/app/_server/authorization";
import { clearSessionCookie, readSessionToken } from "@/app/_server/session";
import type { ActionResult } from "@/app/_shared/action-result";
import { getIdentityComposition } from "@/infrastructure/composition/identity";

export async function logoutAction(
  _prevState: ActionResult,
  _formData: FormData,
): Promise<ActionResult> {
  void _prevState;
  void _formData;

  const sessionId = await readSessionToken();
  if (!sessionId) {
    await clearSessionCookie();
    redirect("/login");
  }

  try {
    const { logout } = getIdentityComposition();
    await logout.execute({ sessionId });
    await clearSessionCookie();
    redirect("/login");
  } catch (error) {
    if (isNextNavigationError(error)) {
      throw error;
    }

    // Ante sesión ya inválida/revocada o cuenta inactiva, limpiar cookie y redirigir a login.
    if (isUnauthenticatedError(error) || isForbiddenError(error)) {
      await clearSessionCookie();
      redirect("/login");
    }

    // Si Logout falla técnicamente, no anunciar revocación confirmada.
    return mapActionError(error);
  }
}
