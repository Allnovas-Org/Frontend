import React from "react";
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { GroupsList } from "./Groups";

test("community group cards use API names, counts and role-scoped links", () => {
  const queries = new QueryClient();
  queries.setQueryData(["community", undefined, "groups", 1, "", undefined, false], {
    count: 1, next: null, previous: null, results: [{ id: "one", slug: "real-group", name: "Real Group", description: "Real description", member_count: 7, discussion_count: 3 }],
  });
  const html = renderToStaticMarkup(<QueryClientProvider client={queries}><MemoryRouter><GroupsList /></MemoryRouter></QueryClientProvider>);
  queries.clear();
  assert.match(html, /Real Group/);
  assert.match(html, /7 members/);
  assert.match(html, /3 posts/);
  assert.match(html, /href="\/applicants\/community\/groups\/real-group"/);
  assert.doesNotMatch(html, /600 Members/);
});
