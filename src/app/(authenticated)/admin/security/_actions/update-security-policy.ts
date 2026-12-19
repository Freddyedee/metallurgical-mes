"use server";

import { revalidatePath } from "next/cache";
import { isNextNavigationError, mapActionError } from "@/app/_server/action-error-mapper";
import { readSessionToken } from "@/app/_server/session";
import {
  errorActionResult,
  successActionResult,
  type ActionResult,
} from "@/app/_shared/action-result";
import { getConfigurationComposition } from "@/infrastructure/composition/configuration";
import type { SecurityPolicyDto } from "@/modules/configuration/application/dto/security-policy.dto";

function parseStrictInteger(value: FormDataEntryValue | null): number {
  if (typeof value !== "string") {
    return Number.NaN;
  }
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) {
    return Number.NaN;
  }
  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) ? parsed : Number.NaN;
}

export async function updateSecurityPolicyAction(
  _prevState: ActionResult<SecurityPolicyDto>,
  formData: FormData,
): Promise<ActionResult<SecurityPolicyDto>> {
  const sessionId = await readSessionToken();
  if (!sessionId) {
    return errorActionResult(
      "UNAUTHENTICATED",
      "Tu sesión no es válida o ha expirado. Inicia sesión nuevamente.",
    );
  }

  // Conversión estricta: nunca convertir cadena vacía a 0.
  const maxFailedAttempts = parseStrictInteger(formData.get("maxFailedAttempts"));
  const lockoutDurationMinutes = parseStrictInteger(formData.get("lockoutDurationMinutes"));
  const rawReason = formData.get("reason");
  const reason = typeof rawReason === "string" ? rawReason : null;

  try {
    const { updateSecurityPolicy } = getConfigurationComposition();
    const result = await updateSecurityPolicy.execute({
      sessionId,
      maxFailedAttempts,
      lockoutDurationMinutes,
      reason,
    });

    revalidatePath("/admin/security");

    if (!result.changed) {
      return successActionResult(
        "Los valores coinciden con la política vigente. No se realizaron modificaciones.",
        result.policy,
      );
    }

    return successActionResult(
      "Política de seguridad actualizada correctamente.",
      result.policy,
    );
  } catch (error) {
    if (isNextNavigationError(error)) {
      throw error;
    }
    return mapActionError(error);
  }
}
