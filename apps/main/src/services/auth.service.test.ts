import assert from "node:assert/strict";
import test from "node:test";
import { api } from "../lib/axios";
import { getCurrentUser, updateCurrentUser } from "./auth.service";

test("authenticated profile reads and updates use the accounts/me endpoint", async (t) => {
	const user = {
		id: "user-1",
		username: "client",
		email: "client@example.test",
		first_name: "Client",
		last_name: "Example",
		created_at: "2026-01-01T00:00:00Z",
		user_role: "Client" as const,
	};
	const get = t.mock.method(api, "get", async () => ({ data: user }));
	await getCurrentUser("test-token");
	assert.equal(get.mock.calls[0].arguments[0], "/auth/me/");
	assert.deepEqual(get.mock.calls[0].arguments[1]?.headers, {
		Authorization: "Bearer test-token",
	});

	const patch = t.mock.method(api, "patch", async () => ({ data: user }));
	await updateCurrentUser({ first_name: "Updated", country: "Ghana" });
	assert.deepEqual(patch.mock.calls[0].arguments, [
		"/auth/me/",
		{ first_name: "Updated", country: "Ghana" },
	]);
});
