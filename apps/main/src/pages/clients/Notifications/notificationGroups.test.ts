import assert from "node:assert/strict";
import test from "node:test";
import { groupNotifications } from "./notificationGroups";
import type { Notification } from "../../../services/notifications.service";

test("activity groups retain older notifications and use local calendar days", () => {
  const now = new Date(2026, 11, 3, 12);
  const make = (id: string, date: Date): Notification => ({
    id, title: id, message: "", resource_path: "/", read_at: null,
    archived: false, created_at: date.toISOString(),
  });
  const groups = groupNotifications([
    make("today", new Date(2026, 11, 3, 1)),
    make("yesterday", new Date(2026, 11, 2, 23)),
    make("older", new Date(2026, 10, 29, 12)),
  ], now);
  assert.deepEqual(groups.map((group) => group.items.map((item) => item.id)), [["today"], ["yesterday"], ["older"]]);
  assert.equal(groups[0].label, "Today");
  assert.equal(groups[1].label, "Yesterday");
});
