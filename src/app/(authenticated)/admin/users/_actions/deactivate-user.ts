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

export async function deactivateUserAction(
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

    const { deactivateUser } = getIdentityComposition();
    await deactivateUser.execute(sessionUser.actor, { userId });

    revalidatePath("/admin/users");
    revalidatePath(`/admin/users/${userId}`);

    return successActionResult("Cuenta desactivada y sesiones activas revocadas.");
  } catch (error) {
    if (isNextNavigationError(error)) {
      throw error;
    }
    return mapActionError(error);
  }
}
