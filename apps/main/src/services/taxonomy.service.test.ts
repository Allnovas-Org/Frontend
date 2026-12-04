import assert from "node:assert/strict";
import test from "node:test";
import { api } from "../lib/axios";
import { getTaxonomy } from "./taxonomy.service";

test("taxonomy fetches all pages through the authenticated API client", async (t) => {
  const get = t.mock.method(api, "get", async (_url, config) => {
    const page = config?.params.page;
    return { data: { count: 2, next: page === 1 ? "next" : null, results: [{ id: page }] } };
  });
  assert.deepEqual((await getTaxonomy()).map((item) => item.id), [1, 2]);
  assert.equal(get.mock.calls[0].arguments[0], "/freelance/taxonomy/");
});

test("taxonomy rejects invalid response shapes", async (t) => {
  t.mock.method(api, "get", async () => ({ data: { results: null } }));
  await assert.rejects(getTaxonomy(), /Could not read/);
});
