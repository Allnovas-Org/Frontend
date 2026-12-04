import React from "react";
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import WorkHistorySideBar from "./WorkHistorySideBar";
import WorkHistoryEmpty from "./WorkHistoryEmpty";

test("work history sidebar displays selected genuine-data filters", () => {
  const html = renderToStaticMarkup(<WorkHistorySideBar filters={{ search: "Morgan", status: "active", budget: "1000_6000" }} onChange={() => {}} />);
  assert.match(html, /value="Morgan"/);
  assert.match(html, />Active</);
  assert.match(html, /\$1,000 - \$6,000/);
  assert.match(html, /USD proposals only/);
});

test("empty work history distinguishes no matches and retains the search controls", () => {
  const html = renderToStaticMarkup(<MemoryRouter><WorkHistoryEmpty filters={{ search: "Morgan" }} onChange={() => {}} /></MemoryRouter>);
  assert.match(html, /No work history matches your filters/);
  assert.match(html, /value="Morgan"/);
  assert.match(html, /More Filters/);
  assert.doesNotMatch(html, /disabled=""/);
});
