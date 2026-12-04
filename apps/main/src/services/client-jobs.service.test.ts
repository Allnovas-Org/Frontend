import assert from "node:assert/strict";
import test from "node:test";
import { api } from "../lib/axios";
import { getClientJobCategories, getClientJobs } from "./client-jobs.service";

test("client jobs request sends search and category with pagination", async (t) => {
  const get = t.mock.method(api, "get", async () => ({ data: { count: 0, next: null, previous: null, results: [] } }));
  await getClientJobs(2, "open", "design", "Web Development");
  assert.deepEqual(get.mock.calls[0].arguments.slice(0, 2), [
    "/client/jobs/", { params: { page: 2, page_size: 10, status: "open", search: "design", category: "Web Development" } },
  ]);
});

test("client job categories reject malformed responses", async (t) => {
  t.mock.method(api, "get", async () => ({ data: { categories: ["Design", 1] } }));
  await assert.rejects(getClientJobCategories(), /Could not read job categories/);
});
