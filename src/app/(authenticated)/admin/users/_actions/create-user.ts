"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isNextNavigationError, mapActionError } from "@/app/_server/action-error-mapper";
import { getAuthenticatedUser } from "@/app/_server/authorization";
import { errorActionResult, type ActionResult } from "@/app/_shared/action-result";
import { getIdentityComposition } from "@/infrastructure/composition/identity";
import { isRoleCode } from "@/modules/identity/domain/role";

export async function createUserAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    const sessionUser = await getAuthenticatedUser();
    if (!sessionUser) {
      return errorActionResult(
        "UNAUTHENTICATED",
        "Tu sesión no es válida o ha expirado. Inicia sesión nuevamente.",
      );
    }

    const firstName = typeof formData.get("firstName") === "string" ? String(formData.get("firstName")).trim() : "";
    const lastName = typeof formData.get("lastName") === "string" ? String(formData.get("lastName")).trim() : "";
    const loginIdentifier =
      typeof formData.get("loginIdentifier") === "string" ? String(formData.get("loginIdentifier")).trim() : "";
    const email = typeof formData.get("email") === "string" ? String(formData.get("email")).trim() : "";
    const rawRole = typeof formData.get("role") === "string" ? String(formData.get("role")).trim() : "";
    // No recortar contraseña inicial.
    const initialPassword =
      typeof formData.get("initialPassword") === "string" ? String(formData.get("initialPassword")) : "";

    const fieldErrors: Record<string, string> = {};
    if (!firstName) fieldErrors.firstName = "El nombre es obligatorio.";
    if (!lastName) fieldErrors.lastName = "El apellido es obligatorio.";
    if (!loginIdentifier) fieldErrors.loginIdentifier = "El identificador de acceso es obligatorio.";
    if (!email) fieldErrors.email = "El correo electrónico es obligatorio.";
    if (!isRoleCode(rawRole)) fieldErrors.role = "Selecciona un rol oficial válido.";
    if (!initialPassword) fieldErrors.initialPassword = "La contraseña inicial es obligatoria.";

    const { createUser } = getIdentityComposition();

    // Si hay errores estructurales pero el actor no tiene permiso, el caso de uso
    // igual comprobará autorización antes de aceptar la mutación si se invoca;
    // comprobamos errores estructurales solo si el rol ya es válido o pasamos al caso de uso
    // para que cualquier intento no autorizado siempre sea rechazado y auditado.
    if (Object.keys(fieldErrors).length > 0 && sessionUser.actor.actorRole === "SYSTEM_ADMIN") {
      return errorActionResult(
        "INVALID_INPUT",
        "Revisa los campos obligatorios antes de continuar.",
        fieldErrors,
      );
    }

    await createUser.execute(sessionUser.actor, {
      id: randomUUID(),
      firstName,
      lastName,
      loginIdentifier,
      email,
      role: rawRole as never,
      initialPassword,
    });

    revalidatePath("/admin/users");
    redirect("/admin/users");
  } catch (error) {
    if (isNextNavigationError(error)) {
      throw error;
    }
    return mapActionError(error);
  }
}
