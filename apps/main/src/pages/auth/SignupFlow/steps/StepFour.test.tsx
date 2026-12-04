import React from "react";
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BetaCodeNotice } from "./StepFour";

test("the verification notice displays the current six-digit beta code", () => {
	const render = (code: string) => renderToStaticMarkup(
		<BetaCodeNotice betaCode={code} disabled={false} onUse={() => {}} />,
	);
	assert.match(render("123456"), /123456/);
	const updated = render("654321");
	assert.match(updated, /654321/);
	assert.doesNotMatch(updated, /123456/);
	assert.equal(render("12345"), "");
});
