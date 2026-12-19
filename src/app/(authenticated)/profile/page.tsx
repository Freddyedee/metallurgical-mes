import { redirect } from "next/navigation";
import { isNextNavigationError } from "@/app/_server/action-error-mapper";
import { isUnauthenticatedError } from "@/app/_server/authorization";
import { readSessionToken } from "@/app/_server/session";
import { ProfileDetails } from "@/app/(authenticated)/profile/_components/profile-details";
import { ServiceUnavailablePanel } from "@/components/layout/service-unavailable-panel";
import { getIdentityComposition } from "@/infrastructure/composition/identity";
import type { OwnProfileDto } from "@/modules/identity/application/dto/own-profile.dto";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const sessionId = await readSessionToken();
  if (!sessionId) {
    redirect("/login");
  }

  let profile: OwnProfileDto | null = null;
  let unavailable = false;

  try {
    const { getOwnProfile } = getIdentityComposition();
    profile = await getOwnProfile.execute({ sessionId });
  } catch (error) {
    if (isNextNavigationError(error)) {
      throw error;
    }
    if (isUnauthenticatedError(error)) {
      redirect("/login");
    }
    unavailable = true;
  }

  if (unavailable || !profile) {
    return <ServiceUnavailablePanel />;
  }

  return <ProfileDetails profile={profile} />;
}
