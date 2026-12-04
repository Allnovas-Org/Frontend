import assert from "node:assert/strict";
import test from "node:test";
import { api } from "../lib/axios";
import { getFreelancerPhoto, getFreelancerWorkExperience, saveFreelancerProfileInfo, saveFreelancerSkills, updateFreelancerSkills, saveFreelancerTools, saveFreelancerVerification, saveFreelancerWorkExperience } from "./freelancer-onboarding.service";

test("profile edits use the owner-scoped endpoints without dropping other skill and tool values", async (t) => {
	const patch = t.mock.method(api, "patch", async () => ({ data: {} }));
	const post = t.mock.method(api, "post", async () => ({ data: {} }));
	await saveFreelancerProfileInfo({ title: "Designer", shbio: "Summary", bio: "About me" });
	await saveFreelancerSkills({ skills: ["Design"], specialization: ["UX"], years_of_experience: 4 });
	await saveFreelancerTools([{ name: "Figma", proficiency_level: "Expert" }]);
	assert.deepEqual(patch.mock.calls[0].arguments.slice(0, 2), [
		"/freelance/signin-flow/profile-info/",
		{ title: "Designer", shbio: "Summary", bio: "About me" },
	]);
	assert.deepEqual(post.mock.calls[0].arguments[1], { skills: ["Design"], specialization: ["UX"], years_of_experience: 4 });
	assert.deepEqual(post.mock.calls[1].arguments[1], { tools: [{ name: "Figma", proficiency_level: "Expert" }] });
});

test("freelancer photo retrieval accepts a missing photo but surfaces other failures", async (t) => {
	const get = t.mock.method(api, "get", async () => { throw { status: 404 }; });
	assert.equal(await getFreelancerPhoto(), null);
	assert.equal(get.mock.calls[0].arguments[0], "/freelance/profile-photo/");
	get.mock.mockImplementation(async () => { throw { status: 500 }; });
	await assert.rejects(getFreelancerPhoto(), (error) => error.status === 500);
});

test("individual skill updates do not replace unrelated profile fields", async (t) => {
	const patch = t.mock.method(api, "patch", async () => ({ data: {} }));
	await updateFreelancerSkills({ years_of_experience: 8 });
	assert.deepEqual(patch.mock.calls[0].arguments, ["/freelance/signin-flow/skills/", { years_of_experience: 8 }]);
});

test("freelancer photo upload sends only the selected photo to the authenticated verification endpoint", async (t) => {
	const post = t.mock.method(api, "post", async () => ({ data: { has_profile_photo: true } }));
	const form = new FormData();
	form.append("profile_photo", new Blob(["image"], { type: "image/png" }), "photo.png");
	await saveFreelancerVerification(form);
	assert.equal(post.mock.calls[0].arguments[0], "/freelance/signin-flow/verification/");
	assert.equal(post.mock.calls[0].arguments[1], form);
	assert.deepEqual(Array.from(form.keys()), ["profile_photo"]);
});

test("work experience reads and replaces the authenticated user's records", async (t) => {
	const work = [{ jobTitle: "Designer", company: "Studio", jobDescription: "Design", stillWorking: true, startMonth: "Jan", startYear: "2020", endMonth: "", endYear: "" }];
	const get = t.mock.method(api, "get", async () => ({ data: { work } }));
	const put = t.mock.method(api, "put", async () => ({ data: { work } }));
	assert.deepEqual(await getFreelancerWorkExperience(), { work });
	assert.deepEqual(await saveFreelancerWorkExperience(work), { work });
	assert.equal(get.mock.calls[0].arguments[0], "/freelance/signin-flow/work-experience/");
	assert.deepEqual(put.mock.calls[0].arguments.slice(0, 2), ["/freelance/signin-flow/work-experience/", { work }]);
});
