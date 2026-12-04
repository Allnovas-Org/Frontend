import assert from "node:assert/strict";
import test from "node:test";
import { workExperienceValidationSchema } from "./workExperienceValidation";

test("work experience dates must be ordered unless the job is ongoing", async () => {
	const entry = { jobTitle: "Designer", company: "Studio", jobDescription: "Design", stillWorking: false, startMonth: "Feb", startYear: "2020", endMonth: "Jan", endYear: "2020" };
	assert.equal(await workExperienceValidationSchema.isValid({ work: [entry] }), false);
	assert.equal(await workExperienceValidationSchema.isValid({ work: [{ ...entry, endMonth: "Mar" }] }), true);
	assert.equal(await workExperienceValidationSchema.isValid({ work: [{ ...entry, stillWorking: true, endMonth: "", endYear: "" }] }), true);
	assert.equal(await workExperienceValidationSchema.isValid({ work: [] }), true);
});
