import React from "react";
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import CommunityFeed from "./CommunityFeed";

test("community renders server posts without sample data", () => {
  const queries = new QueryClient();
  queries.setQueryData(["community", undefined, "posts", 1, "", "", false, undefined, false], {
    count: 1, next: null, previous: null, results: [{
      id: "post", author_id: "owner", author_name: "Real Author", title: "Real discussion", body: "Content from the API",
      category: "Discussion", has_image: false, likes: 2, comment_count: 1, liked: true,
      bookmarked: false, following: false, created_at: "2025-01-01T00:00:00Z", updated_at: "2025-01-01T00:00:00Z",
    }],
  });
  const html = renderToStaticMarkup(<QueryClientProvider client={queries}><MemoryRouter><CommunityFeed search="" category="" composing={false} onClose={() => {}} /></MemoryRouter></QueryClientProvider>);
  queries.clear();
  assert.match(html, /Real discussion/);
  assert.match(html, /Content from the API/);
  assert.match(html, /2 likes/);
  assert.match(html, /Follow/);
  assert.match(html, /href="\/community\/posts\/post"/);
  assert.match(html, /Share/);
  assert.doesNotMatch(html, /Ajayi Samuel/);
});
