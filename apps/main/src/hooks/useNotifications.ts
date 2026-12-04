import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../store/useAuthStore";
import { deleteNotification, getNotifications, getUnreadNotificationCount, markAllNotificationsRead, updateNotification, type NotificationFilter } from "../services/notifications.service";

export const useNotificationCount = () => {
  const userId = useAuthStore((state) => state.user?.id);
  return useQuery({
    queryKey: ["notification-count", userId],
    queryFn: getUnreadNotificationCount,
    enabled: Boolean(userId),
    refetchInterval: 30000,
    retry: false,
  });
};

export const useNotifications = (filter: NotificationFilter = "all", page = 1, search = "", enabled = true) => {
  const userId = useAuthStore((state) => state.user?.id);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["notifications", userId, filter, page, search],
    queryFn: () => getNotifications(filter, page, search),
    enabled: Boolean(userId && enabled),
    refetchInterval: enabled ? 30000 : false,
    retry: false,
  });
  const mutation = useMutation({
    mutationFn: async ({ id, action }: { id?: string; action: "read" | "archive" | "delete" | "read-all" }): Promise<void> => {
      if (action === "read-all") { await markAllNotificationsRead(); return; }
      if (!id) throw new Error("A notification ID is required.");
      if (action === "delete") await deleteNotification(id);
      else await updateNotification(id, action);
    },
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: ["notifications", userId] }),
        client.invalidateQueries({ queryKey: ["notification-count", userId] }),
      ]);
    },
  });
  return { query, mutation };
};
