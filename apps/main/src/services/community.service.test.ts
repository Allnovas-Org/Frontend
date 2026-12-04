import assert from "node:assert/strict";
import test from "node:test";
import { api } from "../lib/axios";
import { getCommunityPosts, getCommunityImage, getCommunityPost, getCommunityMember, getCommunityConnections, getCommunityGroups, getCommunityGroup, toggleGroupMembership, saveCommunityPost, toggleCommunityAction, toggleCommunityFollow, addCommunityComment } from "./community.service";
import { communityPostPath, communityPostReturnPath } from "../pages/community/communityLinks";

test("community requests preserve pagination, filtering, and encoded resource IDs", async (t) => {
  const get = t.mock.method(api, "get", async () => ({ data: { results: [] } }));
  const post = t.mock.method(api, "post", async () => ({ data: {} }));
  await getCommunityPosts(2, "design", "Skills");
  await getCommunityImage("post id");
  await toggleCommunityAction("post id", "reaction", false);
  await addCommunityComment("post id", "reply", "parent id");
  assert.deepEqual(get.mock.calls[0].arguments.slice(0, 2), ["/community/posts/", { params: { page: 2, search: "design", category: "Skills" } }]);
  assert.deepEqual(get.mock.calls[1].arguments.slice(0, 2), ["/community/posts/post%20id/image/", { responseType: "blob" }]);
  assert.equal(post.mock.calls[0].arguments[0], "/community/posts/post%20id/reaction/");
  assert.deepEqual(post.mock.calls[1].arguments.slice(0, 2), ["/community/posts/post%20id/comments/", { body: "reply", parent: "parent id" }]);
});

test("community upload failures are propagated", async (t) => {
  t.mock.method(api, "post", async () => { throw new Error("scanner unavailable"); });
  await assert.rejects(saveCommunityPost(new FormData()), /scanner unavailable/);
});

test("community groups and scoped discussion filters use authenticated API routes", async (t) => {
  const get = t.mock.method(api, "get", async () => ({ data: { results: [] } }));
  const post = t.mock.method(api, "post", async () => ({ data: {} }));
  const remove = t.mock.method(api, "delete", async () => ({ data: {} }));
  await getCommunityGroups(2, "design", "web-development", true);
  await getCommunityGroup("group slug");
  await getCommunityPosts(1, "", "", false, undefined, false, "group slug", undefined, true, "trending");
  await toggleGroupMembership("group slug", false);
  await toggleGroupMembership("group slug", true);
  assert.deepEqual(get.mock.calls[0].arguments[1], { params: { page: 2, search: "design", category: "web-development", joined: "true" } });
  assert.equal(get.mock.calls[1].arguments[0], "/community/groups/group%20slug/");
  assert.deepEqual(get.mock.calls[2].arguments[1], { params: { page: 1, search: "", category: "", group: "group slug", group_only: "true", sort: "trending" } });
  assert.equal(post.mock.calls[0].arguments[0], "/community/groups/group%20slug/membership/");
  assert.equal(remove.mock.calls[0].arguments[0], "/community/groups/group%20slug/membership/");
});

test("stable links and member endpoints use encoded IDs without credentials", async (t) => {
  const get = t.mock.method(api, "get", async () => ({ data: {} }));
  const remove = t.mock.method(api, "delete", async () => ({ data: {} }));
  assert.equal(communityPostPath("post id"), "/community/posts/post%20id");
  await getCommunityPost("post id");
  await getCommunityMember("member id");
  await getCommunityConnections("member id", "followers", 2, "Name");
  await toggleCommunityFollow("member id", true);
  assert.equal(get.mock.calls[0].arguments[0], "/community/posts/post%20id/");
  assert.equal(get.mock.calls[1].arguments[0], "/community/members/member%20id/");
  assert.deepEqual(get.mock.calls[2].arguments.slice(0, 2), ["/community/members/member%20id/followers/", { params: { page: 2, search: "Name" } }]);
  assert.equal(remove.mock.calls[0].arguments[0], "/community/members/member%20id/follow/");
});

test("sign-in resumes only canonical community post paths", () => {
  const path = "/community/posts/01234567-89ab-cdef-0123-456789abcdef";
  assert.equal(communityPostReturnPath({ from: { pathname: path } }), path);
  assert.equal(communityPostReturnPath({ from: { pathname: "//example.com" } }), undefined);
  assert.equal(communityPostReturnPath({ from: { pathname: "/community/posts/../../settings" } }), undefined);
  assert.equal(communityPostReturnPath(null), undefined);
});
