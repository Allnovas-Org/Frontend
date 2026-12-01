import assert from "node:assert/strict";
import test from "node:test";
import { getApiErrorMessage } from "./apiError";

test("backend field validation errors are presented by field", () => {
	assert.equal(
		getApiErrorMessage({
			status: 400,
			message: "Request failed with status code 400",
			data: {
				current_password: ["Current password is incorrect."],
				new_password: ["Password is too common."],
			},
		}, "Fallback"),
		"current password: Current password is incorrect. new password: Password is too common.",
	);
});
