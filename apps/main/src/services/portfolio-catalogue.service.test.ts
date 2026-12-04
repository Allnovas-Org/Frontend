import assert from "node:assert/strict";
import test from "node:test";
import { api } from "../lib/axios";
import { deletePortfolioProject, getPortfolioImage, getPortfolioProjects, savePortfolioProject } from "./portfolio.service";
import { deleteCatalogue, getCatalogue, getCatalogueImage, saveCatalogue, setCataloguePublished } from "./catalogue.service";

test("portfolio operations use authenticated owner-scoped routes and multipart data", async (t) => {
  const get = t.mock.method(api, "get", async () => ({ data: [] }));
  const post = t.mock.method(api, "post", async () => ({ data: {} }));
  const patch = t.mock.method(api, "patch", async () => ({ data: {} }));
  const del = t.mock.method(api, "delete", async () => ({ data: {} }));
  const form = new FormData();
  form.append("skills", JSON.stringify(["Design"]));
  await getPortfolioProjects();
  await getPortfolioImage("project-id", "one");
  await savePortfolioProject(form);
  await savePortfolioProject(form, "project-id");
  await deletePortfolioProject("project-id");
  assert.equal(get.mock.calls[0].arguments[0], "/freelance/portfolio/");
  assert.deepEqual(get.mock.calls[1].arguments.slice(0, 2), ["/freelance/portfolio/project-id/images/one/", { responseType: "blob" }]);
  assert.deepEqual(post.mock.calls[0].arguments.slice(0, 2), ["/freelance/portfolio/", form]);
  assert.deepEqual(patch.mock.calls[0].arguments.slice(0, 2), ["/freelance/portfolio/project-id/", form]);
  assert.equal(del.mock.calls[0].arguments[0], "/freelance/portfolio/project-id/");
});

test("catalogue operations use authenticated browsing, image and lifecycle routes", async (t) => {
  const get = t.mock.method(api, "get", async () => ({ data: [] }));
  const post = t.mock.method(api, "post", async () => ({ data: {} }));
  const patch = t.mock.method(api, "patch", async () => ({ data: {} }));
  const del = t.mock.method(api, "delete", async () => ({ data: {} }));
  const form = new FormData();
  await getCatalogue();
  await getCatalogueImage("service-id", "image-id");
  await saveCatalogue(form);
  await saveCatalogue(form, "service-id");
  await setCataloguePublished("service-id", true);
  await setCataloguePublished("service-id", false);
  await deleteCatalogue("service-id");
  assert.equal(get.mock.calls[0].arguments[0], "/freelance/catalogue/");
  assert.deepEqual(get.mock.calls[1].arguments.slice(0, 2), ["/freelance/catalogue/service-id/images/image-id/", { responseType: "blob" }]);
  assert.equal(post.mock.calls[0].arguments[0], "/freelance/catalogue/");
  assert.equal(post.mock.calls[1].arguments[0], "/freelance/catalogue/service-id/publish/");
  assert.equal(post.mock.calls[2].arguments[0], "/freelance/catalogue/service-id/unpublish/");
  assert.equal(patch.mock.calls[0].arguments[0], "/freelance/catalogue/service-id/");
  assert.equal(del.mock.calls[0].arguments[0], "/freelance/catalogue/service-id/");
});
