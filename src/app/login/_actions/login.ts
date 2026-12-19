"use server";

import { redirect } from "next/navigation";
import { isNextNavigationError, mapActionError } from "@/app/_server/action-error-mapper";
import { setSessionCookie } from "@/app/_server/session";
import { errorActionResult, type ActionResult } from "@/app/_shared/action-result";
import { getIdentityComposition } from "@/infrastructure/composition/identity";

export async function loginAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const rawIdentifier = formData.get("loginIdentifier");
  const rawPassword = formData.get("password");

  const loginIdentifier = typeof rawIdentifier === "string" ? rawIdentifier.trim() : "";
  // No recortar `password`: los espacios forman parte de la credencial.
  const password = typeof rawPassword === "string" ? rawPassword : "";

  const fieldErrors: Record<string, string> = {};
  if (loginIdentifier.length === 0) {
    fieldErrors.loginIdentifier = "Ingresa tu identificador de acceso.";
  }
  if (password.length === 0) {
    fieldErrors.password = "Ingresa tu contraseña.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return errorActionResult(
      "INVALID_INPUT",
      "Completa los campos obligatorios para iniciar sesión.",
      fieldErrors,
    );
  }

  try {
    const { login } = getIdentityComposition();
    const result = await login.execute({
      loginIdentifier,
      password,
    });

    await setSessionCookie(result.sessionId, result.issuedAt);
    redirect("/");
  } catch (error) {
    if (isNextNavigationError(error)) {
      throw error;
    }
    return mapActionError(error);
  }
}
