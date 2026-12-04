import assert from "node:assert/strict";
import test from "node:test";
import { api } from "../lib/axios";
import { getTalent, getTalentPortfolioImage, listSavedTalents, setTalentSaved } from "./talent.service";

test("client talent details and portfolio images use authenticated API requests", async (t) => {
  const get = t.mock.method(api, "get", async () => ({ data: {} }));
  await getTalent("talent id");
  await getTalentPortfolioImage("talent id", "project id", "two");
  assert.equal(get.mock.calls[0].arguments[0], "/freelance/talents/talent%20id/");
  assert.deepEqual(get.mock.calls[1].arguments.slice(0, 2), [
    "/freelance/talents/talent%20id/portfolio/project%20id/images/two/",
    { responseType: "blob" },
  ]);
});

test("portfolio image access failures are surfaced", async (t) => {
  t.mock.method(api, "get", async () => { throw new Error("forbidden"); });
  await assert.rejects(getTalentPortfolioImage("talent", "project", "one"), /forbidden/);
});

test("saved talents requests carry search, pagination and repeated filters", async (t) => {
  const get = t.mock.method(api, "get", async () => ({ data: { count: 0, results: [] } }));
  await listSavedTalents(" React ", 2, "Design", ["UX", "UI"]);
  const [url, config] = get.mock.calls[0].arguments;
  assert.equal(url, "/freelance/saved-talents/");
  assert.equal(config?.params.toString(), "page=2&search=React&category=Design&relevance=UX&relevance=UI");
});

test("save and unsave use authenticated endpoints and propagate failures", async (t) => {
  const post = t.mock.method(api, "post", async () => ({}));
  const remove = t.mock.method(api, "delete", async () => { throw new Error("not allowed"); });
  await setTalentSaved("talent id", true);
  assert.equal(post.mock.calls[0].arguments[0], "/freelance/talents/talent%20id/saved/");
  await assert.rejects(setTalentSaved("talent id", false), /not allowed/);
  assert.equal(remove.mock.calls[0].arguments[0], "/freelance/talents/talent%20id/saved/");
});
