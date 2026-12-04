import assert from "node:assert/strict";
import test from "node:test";
import { api } from "../lib/axios";
import { createEngagement, getEngagements, reviewEngagement, updateEngagement } from "./engagements.service";

test("engagement operations use owner-scoped API routes and preserve lifecycle payloads", async (t) => {
	const get = t.mock.method(api, "get", async () => ({ data: { count: 0, results: [] } }));
	const post = t.mock.method(api, "post", async () => ({ data: {} }));
	await getEngagements(2, undefined, "job-id");
	await getEngagements(1, undefined, undefined, { search: "Morgan", status: "active", budget: "1000_6000" });
	await createEngagement("proposal-id");
	await updateEngagement("engagement-id", "accept");
	await updateEngagement("engagement-id", "milestones/milestone-id/submit");
	await reviewEngagement("engagement-id", 5, "Excellent work");
	assert.equal(get.mock.calls[0].arguments[0], "/jobs/engagements/");
	assert.deepEqual(get.mock.calls[0].arguments[1]?.params, { page: 2, job_id: "job-id" });
	assert.deepEqual(get.mock.calls[1].arguments[1]?.params, { page: 1, search: "Morgan", status: "active", budget: "1000_6000" });
	assert.deepEqual(post.mock.calls[0].arguments.slice(0, 2), ["/jobs/engagements/", { proposal_id: "proposal-id" }]);
	assert.equal(post.mock.calls[1].arguments[0], "/jobs/engagements/engagement-id/accept/");
	assert.equal(post.mock.calls[2].arguments[0], "/jobs/engagements/engagement-id/milestones/milestone-id/submit/");
	assert.deepEqual(post.mock.calls[3].arguments.slice(0, 2), ["/jobs/engagements/engagement-id/review/", { rating: 5, comment: "Excellent work" }]);
});
