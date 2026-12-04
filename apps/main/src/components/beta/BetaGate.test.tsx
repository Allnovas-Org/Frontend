import React from "react";
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import BetaGate from "./BetaGate";

test("the beta gate never renders protected content before session validation", () => {
	const html = renderToStaticMarkup(<BetaGate><p>Protected content</p></BetaGate>);
	assert.match(html, /Checking your access/);
	assert.doesNotMatch(html, /Protected content/);
});
