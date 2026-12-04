import React from "react";
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ClassificationFields } from "./ProfessionalClassifications";

test("professional specialization choices remain scoped to selected categories", () => {
  const queries = new QueryClient();
  queries.setQueryData(["professional-taxonomy"], [
    { id: 1, name: "Web", subcategories: [{ id: 11, name: "Frontend" }] },
    { id: 2, name: "Design", subcategories: [{ id: 22, name: "Branding" }] },
  ]);
  const html = renderToStaticMarkup(<QueryClientProvider client={queries}>
    <ClassificationFields value={{ categories: [1], subcategories: [11] }} onChange={() => undefined} />
  </QueryClientProvider>);
  queries.clear();
  assert.match(html, /Frontend/);
  assert.doesNotMatch(html, /Branding/);
  assert.match(html, /checked/);
});
