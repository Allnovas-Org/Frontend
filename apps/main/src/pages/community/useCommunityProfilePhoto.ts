import { useAuthStore } from "../../store/useAuthStore";
import { useFreelancerPhoto } from "../../hooks/useFreelancerPhoto";

export function useCommunityProfilePhoto() {
  const currentUser = useAuthStore((s) => s.user);
  const { photo } = useFreelancerPhoto(currentUser?.userType === "Freelancer" ? currentUser.id : undefined);
  return typeof photo === 'string' ? photo : undefined;
}
