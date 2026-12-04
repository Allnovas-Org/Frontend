import React from "react";
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import OfferFlow from "./index";

test("legacy hire route directs clients to genuine proposals without simulating payment", () => {
  const html = renderToStaticMarkup(<MemoryRouter><OfferFlow /></MemoryRouter>);
  assert.match(html, /href="\/clients\/projects"/);
  assert.match(html, /Payments and escrow are not available/);
  assert.doesNotMatch(html, /Confirm Payment|Alex Johnson|Spotify/);
});
