"use server";

import { isNextNavigationError, mapActionError } from "@/app/_server/action-error-mapper";
import { readSessionToken } from "@/app/_server/session";
import { errorActionResult, successActionResult, type ActionResult } from "@/app/_shared/action-result";
import { getHoldupComposition } from "@/infrastructure/composition/balance-holdup";

import { parseHoldupForm } from "../_lib/parse-holdup-form";
import { toResultView, type ResultView } from "../_lib/result-view";

export async function previewHoldupAction(formData: FormData): Promise<ActionResult<ResultView>> {
  const sessionId = await readSessionToken();
  if (!sessionId) {
    return errorActionResult("UNAUTHENTICATED", "Tu sesión ha expirado. Inicia sesión nuevamente.");
  }
  const form = parseHoldupForm(formData);
  if (!form.ok) {
    return errorActionResult("VALIDATION_ERROR", "Revise los campos marcados", form.fieldErrors);
  }
  try {
    const preview = await getHoldupComposition().previewHoldup.execute({ sessionId, ...form.input });
    return successActionResult("Cálculo sin guardar", toResultView(preview, preview.totalDryMassTms));
  } catch (error) {
    if (isNextNavigationError(error)) {
      throw error;
    }
    return mapActionError(error);
  }
}
