import assert from "node:assert/strict";
import test from "node:test";
import { api } from "../lib/axios";
import {
	changeClientPassword,
	clientTimezones,
	getClientSettings,
	getFreelancerSettings,
	getClientSessions,
	getClientSettingsPhoto,
	revokeClientSession,
	updateClientSettings,
	updateFreelancerSettings,
	uploadClientSettingsPhoto,
} from "./client-settings.service";

test("settings use authenticated self-service API and forward cancellation", async (t) => {
	const signal = new AbortController().signal;
	const get = t.mock.method(api, "get", async () => ({ data: { notifications: {}, preferences: {} } }));
	await getClientSettings(signal);
	assert.equal(get.mock.calls[0].arguments[0], "/client/settings/");
	assert.equal(get.mock.calls[0].arguments[1]?.signal, signal);
});

test("freelancer preferences use their own authenticated settings endpoint", async (t) => {
	const get = t.mock.method(api, "get", async () => ({ data: {} }));
	const patch = t.mock.method(api, "patch", async () => ({ data: {} }));
	const signal = new AbortController().signal;
	const preferences = { theme: "Dark", language: "English", timezone: "UTC", showOnlineStatus: true, allowProfileSearch: true };
	await getFreelancerSettings(signal);
	await updateFreelancerSettings({ preferences });
	assert.deepEqual(get.mock.calls[0].arguments, ["/freelance/settings/", { signal }]);
	assert.deepEqual(patch.mock.calls[0].arguments, ["/freelance/settings/", { preferences }]);
});

test("settings updates send complete sections and password changes use backend field names", async (t) => {
	const patch = t.mock.method(api, "patch", async () => ({ data: {} }));
	const post = t.mock.method(api, "post", async () => ({ data: {} }));
	const notifications = {
		newMessages: true,
		projectProposals: true,
		paymentUpdates: true,
		newReviews: false,
		marketingEmails: false,
		weeklyDigest: true,
		emailNotifications: true,
		pushNotifications: true,
		smsAlerts: false,
	};
	const preferences = { theme: "Light", language: "English", timezone: "UTC", showOnlineStatus: true, allowProfileSearch: false };
	await updateClientSettings({ notifications, preferences });
	assert.deepEqual(patch.mock.calls[0].arguments, ["/client/settings/", { notifications, preferences }]);
	await changeClientPassword("current", "new", "new");
	assert.deepEqual(post.mock.calls[0].arguments, ["/client/settings/password/", {
		current_password: "current", new_password: "new", confirm_password: "new",
	}]);
	assert.ok(clientTimezones.includes("UTC"));
	assert.ok(clientTimezones.includes("West Africa Time (WAT)"));
});

test("photo retrieval is authenticated as a blob and upload uses the photo multipart field", async (t) => {
	const blob = new Blob(["photo"], { type: "image/jpeg" });
	const get = t.mock.method(api, "get", async () => ({ data: blob }));
	assert.equal(await getClientSettingsPhoto(), blob);
	assert.deepEqual(get.mock.calls[0].arguments, [
		"/client/settings/photo/",
		{ responseType: "blob" },
	]);

	const post = t.mock.method(api, "post", async () => ({ data: {} }));
	const file = new File([blob], "avatar.jpg", { type: "image/jpeg" });
	await uploadClientSettingsPhoto(file);
	const [path, formData] = post.mock.calls[0].arguments;
	assert.equal(path, "/client/settings/photo/");
	assert.ok(formData instanceof FormData);
	assert.equal(formData.get("photo"), file);
});

test("a missing photo is treated as an empty avatar", async (t) => {
	t.mock.method(api, "get", async () => { throw { status: 404 }; });
	assert.equal(await getClientSettingsPhoto(), null);
});

test("photo retrieval does not hide non-404 failures", async (t) => {
	t.mock.method(api, "get", async () => { throw { status: 500 }; });
	await assert.rejects(getClientSettingsPhoto(), (failure: { status?: number }) =>
		failure.status === 500,
	);
});

test("session retrieval and revocation use the session endpoints", async (t) => {
	const signal = new AbortController().signal;
	const get = t.mock.method(api, "get", async () => ({ data: [] }));
	await getClientSessions(signal);
	assert.deepEqual(get.mock.calls[0].arguments, [
		"/client/settings/sessions/",
		{ signal },
	]);
	const remove = t.mock.method(api, "delete", async () => ({ data: undefined }));
	await revokeClientSession(42);
	assert.equal(remove.mock.calls[0].arguments[0], "/client/settings/sessions/42/");
});
