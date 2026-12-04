import { api } from "../lib/axios";

export interface Notification {
  id: string;
  title: string;
  message: string;
  resource_path: string;
  read_at: string | null;
  archived: boolean;
  created_at: string;
}

export interface NotificationPage {
  count: number;
  next: string | null;
  previous: string | null;
  results: Notification[];
}

export type NotificationFilter = "all" | "unread" | "archived";

export const getNotifications = async (filter: NotificationFilter, page: number, search = "") =>
  (await api.get<NotificationPage>("/auth/notifications/", { params: { filter, page, search } })).data;

export const getUnreadNotificationCount = async () =>
  (await api.get<{ count: number }>("/auth/notifications/unread_count/")).data.count;

export const updateNotification = async (id: string, action: "read" | "archive") =>
  (await api.post<Notification>(`/auth/notifications/${encodeURIComponent(id)}/${action}/`)).data;

export const deleteNotification = async (id: string) =>
  api.delete(`/auth/notifications/${encodeURIComponent(id)}/`);

export const markAllNotificationsRead = async () => api.post("/auth/notifications/read-all/");
