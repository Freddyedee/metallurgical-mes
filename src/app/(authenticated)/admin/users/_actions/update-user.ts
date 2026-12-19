"use server";

import { revalidatePath } from "next/cache";
import { isNextNavigationError, mapActionError } from "@/app/_server/action-error-mapper";
import { getAuthenticatedUser } from "@/app/_server/authorization";
import {
  errorActionResult,
  successActionResult,
  type ActionResult,
} from "@/app/_shared/action-result";
import { getIdentityComposition } from "@/infrastructure/composition/identity";

export async function updateUserAction(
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

    const userId = typeof formData.get("userId") === "string" ? String(formData.get("userId")).trim() : "";
    const firstName = typeof formData.get("firstName") === "string" ? String(formData.get("firstName")).trim() : "";
    const lastName = typeof formData.get("lastName") === "string" ? String(formData.get("lastName")).trim() : "";
    const email = typeof formData.get("email") === "string" ? String(formData.get("email")).trim() : "";

    const { updateUser } = getIdentityComposition();
    await updateUser.execute(sessionUser.actor, {
      userId,
      firstName,
      lastName,
      email,
    });

    revalidatePath("/admin/users");
    revalidatePath(`/admin/users/${userId}`);
    revalidatePath("/profile");

    return successActionResult("Datos de la cuenta guardados correctamente.");
  } catch (error) {
    if (isNextNavigationError(error)) {
      throw error;
    }
    return mapActionError(error);
  }
}
