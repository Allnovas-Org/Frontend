import { externalCompensation } from "./externalOpportunity";
import type { FreelancerJob } from "../../services/jobs.service";
import type { Job } from "../../types";

const EXPERIENCE_LABELS: Record<string, string> = {
	entry: "Entry level",
	intermediate: "Intermediate",
	expert: "Expert",
};

const DURATION_LABELS: Record<string, string> = {
	less_than_1_month: "Less than 1 month",
	"1_to_3_months": "1 to 3 months",
	"3_to_6_months": "3 to 6 months",
};

export const toMarketplaceJob = (job: FreelancerJob): Job & { expected_deliverables?: string[] } => {
	const postedAt = Date.parse(job.published_at || (job.external_opportunity ? "" : job.created_at));
	const experience = job.experience_level
		? EXPERIENCE_LABELS[job.experience_level]
		: undefined;
	const budget = job.budget
		? `${job.currency} ${Number(job.budget).toLocaleString()}${job.budget_type === "hourly" ? " / hour" : ""}`
		: "Budget not specified";

	return {
		id: job.id,
                externalOpportunity: job.external_opportunity,
		logo: "",
		company: job.client_display_name,
        clientProfileId: job.client_profile_id ?? null,
		position: job.title,
		applicants: job.applicant_count,
		badges: [
			...(experience
				? [{ type: "experience", value: experience }]
				: []),
			...(job.budget_type
				? [{
						type: "jobType",
						value: job.budget_type === "hourly" ? "Hourly" : "Fixed price",
					}]
				: []),
		],
		description: job.description,
		responsibilities: job.responsibilities,
        expected_deliverables: job.expected_deliverables,
		skills: job.skills,
		price: job.external_opportunity
                        ? externalCompensation(job.external_opportunity)
                        : budget,
		postedDate: Number.isFinite(postedAt) ? postedAt : 0,
		posted: "",
		experience,
		budget: job.budget || undefined,
		currency: job.currency,
		delivery: job.project_duration
			? DURATION_LABELS[job.project_duration] || job.project_duration
			: undefined,
		about: job.description,
		category: job.category,
		hearted: job.has_saved,
		applied: job.has_applied,
	};
};
