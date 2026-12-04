import assert from "node:assert/strict";
import test from "node:test";
import { api } from "../lib/axios";
import { getNotifications, getUnreadNotificationCount, markAllNotificationsRead, updateNotification } from "./notifications.service";

test("notification API uses filters, unread counts, and read actions", async (t) => {
  const get = t.mock.method(api, "get", async () => ({ data: { count: 3 } }));
  const post = t.mock.method(api, "post", async () => ({ data: {} }));
  await getNotifications("unread", 2, "project");
  assert.equal(await getUnreadNotificationCount(), 3);
  await updateNotification("notification id", "read");
  await markAllNotificationsRead();
  assert.deepEqual(get.mock.calls[0].arguments.slice(0, 2), ["/auth/notifications/", { params: { filter: "unread", page: 2, search: "project" } }]);
  assert.equal(post.mock.calls[0].arguments[0], "/auth/notifications/notification%20id/read/");
  assert.equal(post.mock.calls[1].arguments[0], "/auth/notifications/read-all/");
});

test("notification errors are propagated", async (t) => {
  t.mock.method(api, "post", async () => { throw new Error("forbidden"); });
  await assert.rejects(updateNotification("other", "read"), /forbidden/);
});
