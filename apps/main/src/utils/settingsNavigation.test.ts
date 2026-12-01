import assert from "node:assert/strict";
import test from "node:test";
import { getAccountSettingsPath } from "./settingsNavigation";

test("settings navigation keeps clients and freelancers in their own settings areas", () => {
	assert.equal(getAccountSettingsPath("Client"), "/clients/settings");
	assert.equal(getAccountSettingsPath("Client", "/notifications"), "/clients/settings/notifications");
	assert.equal(getAccountSettingsPath("Client", "/withdraw"), "/clients/settings");
	assert.equal(getAccountSettingsPath("Freelancer"), "/settings");
	assert.equal(getAccountSettingsPath("Freelancer", "/withdraw"), "/settings/withdraw");
});
