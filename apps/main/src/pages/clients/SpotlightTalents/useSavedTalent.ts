import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setTalentSaved } from "../../../services/talent.service";
import { useAuthStore } from "../../../store/useAuthStore";

export function useSavedTalent() {
  const userId = useAuthStore((state) => state.user?.id);
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, saved }: { id: string; saved: boolean }) => setTalentSaved(id, saved),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: ["talents", userId] }),
        client.invalidateQueries({ queryKey: ["saved-talents", userId] }),
        client.invalidateQueries({ queryKey: ["talent-detail", userId] }),
      ]);
    },
  });
}
