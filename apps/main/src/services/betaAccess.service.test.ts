import assert from "node:assert/strict";
import test from "node:test";
import { AxiosError, AxiosHeaders, type AxiosAdapter } from "axios";
import { api } from "../lib/axios";
import { signupWithEmail } from "./auth.service";
import { betaSessionAllowsAccess, betaValidationErrorMessage, getBetaSessionStatus, leaveBetaSession, validateBetaAccess } from "./betaAccess.service";
import { BETA_ACCESS_REQUIRED, BETA_FINANCIAL_RESTRICTED, getBetaSession, storeBetaSession } from "../utils/betaSession";

test("beta gate decisions fail closed and distinguish invalid codes and rate limits", () => {
	const status = { private_beta_enabled: true, active: true, expires_at: "2030-01-01T00:00:00Z" };
	const now = Date.parse("2029-01-01T00:00:00Z");
	assert.equal(betaSessionAllowsAccess(status, true, now), true);
	assert.equal(betaSessionAllowsAccess(status, false, now), false);
	assert.equal(betaSessionAllowsAccess({ ...status, active: false }, true, now), false);
	assert.equal(betaSessionAllowsAccess(status, true, Date.parse("2031-01-01T00:00:00Z")), false);
	assert.equal(betaSessionAllowsAccess({ ...status, private_beta_enabled: false }, false, now), true);
	assert.match(betaValidationErrorMessage({ status: 400 }), /invalid or has expired/);
	assert.match(betaValidationErrorMessage({ status: 429 }), /Too many attempts/);
	assert.match(betaValidationErrorMessage({}), /connection/);
});

test("beta API attaches credentials only to the trusted API and handles revocation separately", async () => {
	const values = new Map<string, string>();
	const storage: Storage = {
		get length() { return values.size; },
		clear: () => values.clear(),
		getItem: (key) => values.get(key) ?? null,
		key: (index) => Array.from(values.keys())[index] ?? null,
		removeItem: (key) => { values.delete(key); },
		setItem: (key, value) => { values.set(key, value); },
	};
	const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
	const previousStorage = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
	const previousLocalStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
	const browser = Object.assign(new EventTarget(), { location: new URL("http://test.invalid/") });
	Object.defineProperty(globalThis, "window", { value: browser, configurable: true });
	Object.defineProperty(globalThis, "sessionStorage", { value: storage, configurable: true });
	Object.defineProperty(globalThis, "localStorage", { value: storage, configurable: true });
	const originalAdapter = api.defaults.adapter;
	let responseData: unknown = {};
	let status = 200;
	let seenHeader: unknown;
	let seenPayload: unknown;
	let seenMethod: string | undefined;
	let revoked = 0;
	let restricted = 0;
	browser.addEventListener(BETA_ACCESS_REQUIRED, () => revoked++);
	browser.addEventListener(BETA_FINANCIAL_RESTRICTED, () => restricted++);
	const adapter: AxiosAdapter = async (config) => {
		seenHeader = config.headers.get("X-Beta-Session");
		seenPayload = config.data;
		seenMethod = config.method;
		const response = { data: responseData, status, statusText: "", headers: new AxiosHeaders(), config };
		if (status >= 400) throw new AxiosError("Request failed", undefined, config, undefined, response);
		return response;
	};
	api.defaults.adapter = adapter;
	try {
		responseData = { private_beta_enabled: true, active: false, expires_at: null };
		assert.equal((await getBetaSessionStatus()).active, false);
		responseData = { private_beta_enabled: "yes", active: true, expires_at: null };
		await assert.rejects(getBetaSessionStatus, /Invalid beta session response/);

		responseData = { message: "OK", session_token: "test-session", session_header: "X-Beta-Session", expires_at: "2099-01-01T00:00:00Z" };
		const validation = await validateBetaAccess("test-code");
		assert.deepEqual(JSON.parse(String(seenPayload)), { code: "test-code" });
		storeBetaSession(validation.session_token);
		responseData = { private_beta_enabled: true, active: true, expires_at: "2099-01-01T00:00:00Z" };
		await getBetaSessionStatus();
		assert.equal(seenHeader, "test-session");
		await api.get("https://outside.invalid/auth/beta/access/session/");
		assert.equal(seenHeader, undefined);
		await api.get("http://test.invalid/not-api/");
		assert.equal(seenHeader, undefined);

		responseData = { beta_signup_code: "123456", message: "OK", info: { expires_in_seconds: 300, resend_after_seconds: 0 } };
		const first = await signupWithEmail({ email: "test@example.test", user_type: "Client" });
		assert.equal(first.beta_signup_code, "123456");
		assert.equal(seenHeader, "test-session");
		assert.deepEqual(JSON.parse(String(seenPayload)), { email: "test@example.test", user_type: "Client" });
		responseData = { beta_signup_code: "654321", message: "OK", info: { expires_in_seconds: 300, resend_after_seconds: 0 } };
		assert.equal((await signupWithEmail({ email: "test@example.test", user_type: "Client" })).beta_signup_code, "654321");

		status = 403;
		responseData = { code: "beta_financial_restricted" };
		await assert.rejects(() => api.get("/financial/"));
		assert.equal(restricted, 1);
		assert.equal(getBetaSession(), "test-session");
		responseData = { code: "beta_access_required" };
		await assert.rejects(() => api.get("/protected/"));
		assert.equal(revoked, 1);
		assert.equal(getBetaSession(), null);
		status = 204;
		storeBetaSession("test-session");
		await leaveBetaSession();
		assert.equal(seenMethod, "delete");
		assert.equal(seenHeader, "test-session");
	} finally {
		api.defaults.adapter = originalAdapter;
		if (previousWindow) Object.defineProperty(globalThis, "window", previousWindow);
		else Reflect.deleteProperty(globalThis, "window");
		if (previousStorage) Object.defineProperty(globalThis, "sessionStorage", previousStorage);
		else Reflect.deleteProperty(globalThis, "sessionStorage");
		if (previousLocalStorage) Object.defineProperty(globalThis, "localStorage", previousLocalStorage);
		else Reflect.deleteProperty(globalThis, "localStorage");
	}
});
