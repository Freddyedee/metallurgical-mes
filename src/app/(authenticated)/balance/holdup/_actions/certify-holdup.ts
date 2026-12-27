"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { isNextNavigationError, mapActionError } from "@/app/_server/action-error-mapper";
import { readSessionToken } from "@/app/_server/session";
import { errorActionResult, type ActionResult } from "@/app/_shared/action-result";
import { getHoldupComposition } from "@/infrastructure/composition/balance-holdup";

import { parseHoldupForm } from "../_lib/parse-holdup-form";

export async function certifyHoldupAction(formData: FormData): Promise<ActionResult> {
  const sessionId = await readSessionToken();
  if (!sessionId) {
    return errorActionResult("UNAUTHENTICATED", "Tu sesión ha expirado. Inicia sesión nuevamente.");
  }
  const form = parseHoldupForm(formData);
  if (!form.ok) {
    return errorActionResult("VALIDATION_ERROR", "Revise los campos marcados", form.fieldErrors);
  }
  let certificateId: string;
  try {
    const certificate = await getHoldupComposition().certifyHoldup.execute({ sessionId, ...form.input });
    certificateId = certificate.id;
  } catch (error) {
    if (isNextNavigationError(error)) {
      throw error;
    }
    return mapActionError(error);
  }
  revalidatePath("/balance/holdup");
  redirect(`/balance/holdup/${certificateId}`);
}
