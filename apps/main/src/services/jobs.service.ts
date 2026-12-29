import { api } from "../lib/axios";

export interface ExternalOpportunity {
    source: string;
    source_name: string;
    source_url: string;
    application_url: string;
    application_mode: "redirect";
    employment_type?: string;
    compensation: {
        minimum: string | null;
        maximum: string | null;
        currency: string | null;
        period: string | null;
    };
    supports_native_contract: boolean;
    supports_native_payment: boolean;
}

export interface FreelancerJob {
        external_opportunity?: ExternalOpportunity;
	id: string;
	title: string;
	description: string;
	expected_deliverables?: string[];
	screening_questions?: string[];
	responsibilities: string;
	budget: string | null;
	currency: string;
	category: string;
	skills: string[];
	status: "open" | "in_progress" | "completed" | "cancelled" | "draft";
	created_at: string;
	updated_at: string;
	freelancers_needed: number | null;
	budget_type: "fixed" | "hourly" | null;
	project_duration: string | null;
	experience_level: "entry" | "intermediate" | "expert" | null;
	published_at: string | null;
	applicant_count: number | null;
	has_applied: boolean;
	has_saved: boolean;
	client_display_name: string;
        client_profile_id?: string | null;
}

export interface Page<T> {
	count: number;
	next: string | null;
	previous: string | null;
	results: T[];
}

export interface JobFilters {
        include_imported?: number;
	page?: number;
	page_size?: number;
	search?: string;
	category?: string;
	professional_category?: number;
	professional_subcategory?: number;
	experience_level?: string[];
	budget_type?: string[];
	budget_min?: number;
	budget_max?: number;
	posted_after?: string;
	sort?: "recent" | "budget_low" | "budget_high";
}

export interface SavedJobRecord {
	job: FreelancerJob;
	created_at: string;
}

export interface ProposalAttachment {
	id: string;
	original_name: string;
	content_type: string;
	size: number;
	created_at: string;
	download_url: string;
}

export interface ScreeningResponse {
    question: string;
    answer: string;
}

export interface JobProposal {
    shortlisted?: boolean | null;
    screening_answers?: ScreeningResponse[];
	id: string;
	job_title: string;
	job_currency: string;
	freelancer_id: string;
	freelancer_name: string | null;
	freelancer_title: string | null;
	cover_letter: string;
	duration: string;
	proposed_amount: string;
	progress_based: boolean;
	unified_payment: boolean;
	compensation_plan: Array<{
		description: string;
		dueDate: string;
		amount: string;
	}>;
	status: "submitted" | "withdrawn";
	created_at: string;
	updated_at: string;
	attachments: ProposalAttachment[];
}

export interface JobProposalPayload {
    screening_responses?: ScreeningResponse[];
	job_id: string;
	cover_letter: string;
	duration: string;
	proposed_amount: string;
	progress_based: boolean;
	unified_payment: boolean;
	compensation_plan: JobProposal["compensation_plan"];
	attachments: File[];
}

const pageParams = (filters: JobFilters): URLSearchParams => {
	const params = new URLSearchParams();
	Object.entries(filters).forEach(([key, value]) => {
		if (value === undefined || value === null || value === "") return;
		if (Array.isArray(value)) {
			value.forEach((item) => params.append(key, String(item)));
			return;
		}
		params.set(key, String(value));
	});
	return params;
};

export const getProjectScreeningQuestions = async (
        jobId: string,
        signal?: AbortSignal,
): Promise<string[]> => {
        const { data } = await api.get<FreelancerJob>(
                `/jobs/jobs/${encodeURIComponent(jobId)}/`,
                { signal },
        );

        if (!data || data.id !== jobId || data.external_opportunity) {
                throw new Error("Could not confirm the native project.");
        }

        if (
                !Array.isArray(data.screening_questions) ||
                !data.screening_questions.every(
                        question => typeof question === "string" && question.trim()
                )
        ) {
                throw new Error("Could not confirm the screening requirements.");
        }

        return data.screening_questions;
};

export const getOpenJobs = async (
	filters: JobFilters,
	signal?: AbortSignal,
): Promise<Page<FreelancerJob>> =>
	(await api.get<Page<FreelancerJob>>("/jobs/jobs/", {
		params: pageParams({ ...filters, include_imported: 1 }),
		signal,
	})).data;

export const getSavedJobs = async (
	filters: JobFilters,
	signal?: AbortSignal,
): Promise<Page<SavedJobRecord>> =>
	(await api.get<Page<SavedJobRecord>>("/jobs/saved-jobs/", {
		params: pageParams({ ...filters, include_imported: 1 }),
		signal,
	})).data;

export const saveJob = async (jobId: string): Promise<SavedJobRecord> =>
	(await api.post<SavedJobRecord>("/jobs/saved-jobs/", { job_id: jobId })).data;

export const removeSavedJob = async (jobId: string): Promise<void> => {
	await api.delete(`/jobs/saved-jobs/${encodeURIComponent(jobId)}/`);
};

const proposalFormData = (payload: JobProposalPayload) => {
	const formData = new FormData();
	formData.append("job_id", payload.job_id);
	formData.append("cover_letter", payload.cover_letter);
	formData.append("duration", payload.duration);
	formData.append("proposed_amount", payload.proposed_amount);
	formData.append("progress_based", String(payload.progress_based));
	formData.append("unified_payment", String(payload.unified_payment));
	formData.append("compensation_plan", JSON.stringify(payload.compensation_plan));
        if (payload.screening_responses !== undefined) {
                formData.append(
                        "screening_responses",
                        JSON.stringify(payload.screening_responses),
                );
        }
	payload.attachments.forEach((file) => formData.append("attachments", file));
	return formData;
};

export const getJobProposals = async (
    jobId?: string,
    signal?: AbortSignal,
    page?: number,
    shortlistedOnly = false,
): Promise<Page<JobProposal>> =>
    (await api.get<Page<JobProposal>>("/jobs/proposals/", {
        params: jobId || page || shortlistedOnly ? {
            ...(jobId ? { job_id: jobId } : {}),
            ...(page ? { page } : {}),
            ...(shortlistedOnly ? { shortlisted: 1 } : {}),
        } : undefined,
        signal,
    })).data;


export const getProposalAttachment = async (proposalId: string, attachmentId: string) =>
	(await api.get<Blob>(`/jobs/proposals/${encodeURIComponent(proposalId)}/attachments/${encodeURIComponent(attachmentId)}/`, { responseType: "blob" })).data;

export const submitJobProposal = async (
	payload: JobProposalPayload,
): Promise<JobProposal> =>
	(await api.post<JobProposal>(
		"/jobs/proposals/",
		proposalFormData(payload),
	)).data;

export const updateJobProposal = async (
	proposalId: string,
	payload: Omit<JobProposalPayload, "job_id">,
): Promise<JobProposal> => {
	const formData = proposalFormData({ ...payload, job_id: "" });
	formData.delete("job_id");
	return (await api.patch<JobProposal>(
		`/jobs/proposals/${encodeURIComponent(proposalId)}/`,
		formData,
	)).data;
};

export const withdrawJobProposal = async (
	proposalId: string,
): Promise<JobProposal> =>
	(await api.post<JobProposal>(
		`/jobs/proposals/${encodeURIComponent(proposalId)}/withdraw/`,
	)).data;


export const setProposalShortlisted = async (
    proposalId: string,
    shortlisted: boolean,
): Promise<JobProposal> => {
    const { data } = await api.post<JobProposal>(
        `/jobs/proposals/${encodeURIComponent(proposalId)}/shortlist/`,
        { shortlisted },
    );

    if (data.id !== proposalId || data.shortlisted !== shortlisted) {
        throw new Error("Could not confirm shortlist update.");
    }

    return data;
};
