import assert from "node:assert/strict";
import test from "node:test";
import { api } from "../lib/axios";
import { getClientProfileInfo, updateClientProfileInfo } from "./client-profile.service";

test("client professional profile reads the authenticated individual endpoint", async (t) => {
	const get = t.mock.method(api, "get", async (path: string) => ({
		data: path.endsWith("type-of-client/")
			? { client_type: "Individual_Client" }
			: { title: "Founder", about_you: "Profile", website: null },
	}));
	const profile = await getClientProfileInfo();
	assert.deepEqual(profile, {
		clientType: "Individual_Client",
		info: { title: "Founder", about_you: "Profile", website: null },
	});
	assert.deepEqual(get.mock.calls.map((call) => call.arguments[0]), [
		"/client/signin-flow/type-of-client/",
		"/client/signin-flow/individual-info/",
	]);
});

test("company professional profile updates preserve the company endpoint contract", async (t) => {
	const patch = t.mock.method(api, "patch", async (_path: string, data: unknown) => ({ data }));
	const profile = {
		clientType: "Company_Client" as const,
		info: {
			company_name: "Example Co",
			company_size: 12,
			company_industry: "Technology",
			company_description: "Updated description",
			company_website: "https://example.test",
		},
	};
	await updateClientProfileInfo(profile);
	assert.deepEqual(patch.mock.calls[0].arguments, [
		"/client/signin-flow/company-info/",
		profile.info,
	]);
});
