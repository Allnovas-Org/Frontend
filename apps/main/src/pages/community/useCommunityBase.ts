import { useAuthStore } from "../../store/useAuthStore";

export const useCommunityBase = () => {
  const role = useAuthStore((state) => state.user?.userType);
  return `/${role === "Client" ? "clients" : "applicants"}/community`;
};
