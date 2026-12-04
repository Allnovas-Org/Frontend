import { useCallback, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getFreelancerClassifications, saveFreelancerClassifications, type FreelancerClassifications } from "../services/freelancer-onboarding.service";
import { useAuthStore } from "../store/useAuthStore";

export const useProfessionalClassifications = () => {
  const userId = useAuthStore((state) => state.user?.id);
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["freelancer-classifications", userId], queryFn: getFreelancerClassifications, enabled: Boolean(userId), retry: false, staleTime: 5 * 60 * 1000, refetchOnWindowFocus: false });
  const [value, setValue] = useState<FreelancerClassifications>({ categories: [], subcategories: [] });
  useEffect(() => { if (query.data) setValue(query.data); }, [query.data]);
  const save = useCallback(async (next: FreelancerClassifications) => {
    const saved = await saveFreelancerClassifications(next);
    client.setQueryData(["freelancer-classifications", userId], saved);
    setValue(saved);
  }, [client, userId]);
  return { query, value, setValue, save };
};
