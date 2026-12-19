"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isNextNavigationError, mapActionError } from "@/app/_server/action-error-mapper";
import { getAuthenticatedUser } from "@/app/_server/authorization";
import { clearSessionCookie } from "@/app/_server/session";
import {
  errorActionResult,
  successActionResult,
  type ActionResult,
} from "@/app/_shared/action-result";
import { getIdentityComposition } from "@/infrastructure/composition/identity";

export async function changeUserRoleAction(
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
    const newRole = typeof formData.get("newRole") === "string" ? String(formData.get("newRole")).trim() : "";
    const previousRoleOfSelf = sessionUser.actor.actorRole;

    const { changeUserRole } = getIdentityComposition();
    const updated = await changeUserRole.execute(sessionUser.actor, {
      userId,
      newRole: newRole as never,
    });

    revalidatePath("/admin/users");
    revalidatePath(`/admin/users/${userId}`);

    if (userId === sessionUser.actor.actorId && updated.role !== previousRoleOfSelf) {
      await clearSessionCookie();
      redirect("/login");
    }

    return successActionResult(
      "Rol actualizado correctamente. Si hubo cambio efectivo, las sesiones de la cuenta fueron revocadas.",
    );
  } catch (error) {
    if (isNextNavigationError(error)) {
      throw error;
    }
    return mapActionError(error);
  }
}
