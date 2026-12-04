import React from "react";
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import NotificationFeed from "./NotificationFeed";

test("notifications render server events without sample data", () => {
  const queries = new QueryClient();
  queries.setQueryData(["notifications", undefined, "all", 1, ""], {
    count: 1, next: null, previous: null, results: [{
      id: "notice", title: "New message", message: "A real message arrived.",
      resource_path: "/clients/messages/123", read_at: null, archived: false, created_at: "2025-01-01T00:00:00Z",
    }],
  });
  const html = renderToStaticMarkup(<QueryClientProvider client={queries}><MemoryRouter><NotificationFeed /></MemoryRouter></QueryClientProvider>);
  queries.clear();
  assert.match(html, /A real message arrived/);
  assert.match(html, /Mark all as read/);
  assert.doesNotMatch(html, /UI\/UX Designer Needed/);
});

test("compact notifications retain the grouped activity layout", () => {
  const queries = new QueryClient();
  queries.setQueryData(["notifications", undefined, "all", 1, ""], {
    count: 1, next: null, previous: null, results: [{
      id: "notice", title: "New message", message: "A real message arrived.",
      resource_path: "/clients/messages/123", read_at: null, archived: false, created_at: new Date().toISOString(),
    }],
  });
  const html = renderToStaticMarkup(<QueryClientProvider client={queries}><MemoryRouter><NotificationFeed compact /></MemoryRouter></QueryClientProvider>);
  queries.clear();
  assert.match(html, /Today \(1\)/);
  assert.match(html, /New message/);
  assert.doesNotMatch(html, /Search notifications/);
});
