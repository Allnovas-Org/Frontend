import assert from "node:assert/strict";
import test from "node:test";

test("signup keeps beta codes in memory and removes legacy credentials from storage", async () => {
	const values = new Map<string, string>();
	values.set("signup-storage", JSON.stringify({
		state: { email: "old@example.test", betaAccessKey: "legacy-key", betaCode: "111111" },
		version: 1,
	}));
	const storage: Storage = {
		get length() { return values.size; },
		clear: () => values.clear(),
		getItem: (key) => values.get(key) ?? null,
		key: (index) => Array.from(values.keys())[index] ?? null,
		removeItem: (key) => { values.delete(key); },
		setItem: (key, value) => { values.set(key, value); },
	};
	const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
	Object.defineProperty(globalThis, "window", {
		value: { localStorage: storage },
		configurable: true,
	});

	try {
		const { useSignupStore } = await import("./useSignupStore");
		const state = useSignupStore.getState();
		assert.equal(state.betaCode, "");
		assert.doesNotMatch(storage.getItem("signup-storage") ?? "", /legacy-key|111111/);
		state.setUserType("Client");
		state.setEmail("test@example.test");
		state.setBetaCode("123456");
		assert.equal(useSignupStore.getState().betaCode, "123456");

		state.setBetaCode("654321");
		assert.equal(useSignupStore.getState().betaCode, "654321");
		const persisted = JSON.parse(storage.getItem("signup-storage") ?? "{}");
		assert.equal(persisted.state.email, "test@example.test");
		assert.equal(persisted.state.userType, "Client");
		assert.equal("betaAccessKey" in persisted.state, false);
		assert.equal("betaCode" in persisted.state, false);

		state.setEmail("other@example.test");
		assert.equal(useSignupStore.getState().betaCode, "");
		state.reset();
	} finally {
		if (previousWindow) {
			Object.defineProperty(globalThis, "window", previousWindow);
		} else {
			Reflect.deleteProperty(globalThis, "window");
		}
	}
});
