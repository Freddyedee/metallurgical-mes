"use server";

import { isNextNavigationError, mapActionError } from "@/app/_server/action-error-mapper";
import { readSessionToken } from "@/app/_server/session";
import { errorActionResult, successActionResult, type ActionResult } from "@/app/_shared/action-result";
import { getHoldupComposition } from "@/infrastructure/composition/balance-holdup";

import { toComparisonRows, type ComparisonRow } from "../_lib/comparison-view";
import { parseHoldupForm } from "../_lib/parse-holdup-form";

export interface CorrectionView {
  readonly hasChanges: boolean;
  readonly rows: ReadonlyArray<ComparisonRow>;
}

export async function previewCorrectionAction(formData: FormData): Promise<ActionResult<CorrectionView>> {
  const sessionId = await readSessionToken();
  if (!sessionId) {
    return errorActionResult("UNAUTHENTICATED", "Tu sesión ha expirado. Inicia sesión nuevamente.");
  }
  const form = parseHoldupForm(formData);
  if (!form.ok) {
    return errorActionResult("VALIDATION_ERROR", "Revise los campos marcados", form.fieldErrors);
  }
  try {
    const preview = await getHoldupComposition().previewCorrection.execute({
      sessionId,
      certificateId: String(formData.get("certificateId")),
      expectedRevision: Number(formData.get("revision")),
      vessels: form.input.vessels,
    });
    return successActionResult("Comparación sin guardar", {
      hasChanges: preview.hasChanges,
      rows: toComparisonRows(preview),
    });
  } catch (error) {
    if (isNextNavigationError(error)) {
      throw error;
    }
    return mapActionError(error);
  }
}
