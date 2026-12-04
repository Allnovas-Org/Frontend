import type { Notification } from "../../../services/notifications.service";

export function groupNotifications(items: Notification[], now = new Date()): Array<{ label: string; items: Notification[] }> {
  const today = now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const groups = new Map<string, Notification[]>();
  for (const item of items) {
    const date = new Date(item.created_at);
    const label = date.toDateString() === today ? "Today"
      : date.toDateString() === yesterday.toDateString() ? "Yesterday"
        : date.toLocaleDateString();
    const existing = groups.get(label);
    if (existing) existing.push(item);
    else groups.set(label, [item]);
  }
  return Array.from(groups, ([label, grouped]) => ({ label, items: grouped }));
}
