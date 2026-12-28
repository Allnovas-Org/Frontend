import React from "react";
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SavedTalents from "./SavedTalents";

function renderSaved(results: object[]) {
  const client = new QueryClient();
  client.setQueryData(["saved-talents", undefined, "", 1, "All Categories", []], { count: results.length, results });
  return renderToStaticMarkup(<QueryClientProvider client={client}><MemoryRouter><SavedTalents /></MemoryRouter></QueryClientProvider>);
}

test("saved talents empty state displays current guidance without fabricated profiles", () => {
  const html = renderSaved([]);
  assert.match(html, /Build your dream team/);
  assert.match(html, /haven&#x27;t saved any available talents/);
  assert.doesNotMatch(html, /Alex Johnson|16,500|pravatar/);
});

test("saved talents renders genuine API data with an unsave control", () => {
  const html = renderSaved([{ id: "talent-1", full_name: "Real Talent", title: "Designer", skills: ["Design"], profile_picture: null, hourly_rate: "25", currency: "USD", is_saved: true }]);
  assert.match(html, /Real Talent/);
  assert.match(html, /Designer/);
  assert.match(html, /Remove saved talent/);
  assert.doesNotMatch(html, /Alex Johnson|pravatar/);
});
