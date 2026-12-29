import { api } from "../lib/axios";
import type { Page } from "./jobs.service";

export interface Submission { id: string; version: number; notes: string; links: string[]; status: string; revision_instructions: string; created_at: string; attachments: {id: string; original_name: string; size: number}[] }
export interface Engagement {
 expected_deliverables?: string[];
	id: string;
	proposal_id: string;
	job_id: string;
	job_title: string;
	description: string;
	category: string;
	skills: string[];
	currency: string;
	proposed_amount: string;
	duration: string;
	client_name: string;
	freelancer_name: string;
	status: "offered" | "declined" | "cancelled" | "active" | "completion_requested" | "completed";
	accepted_at: string | null;
	completed_at: string | null;
	milestones: Array<{
		id: string;
		description: string;
		due_date: string;
        submissions?: Submission[];
		amount: string;
		status: "pending" | "submitted" | "completed";
		test_funding_status?: "unavailable" | "not_started" | "pending" | "verified";
	}>;
	review?: { rating: number; comment: string } | null;
}

export interface EngagementFilters {
	search?: string;
	category?: string;
	status?: "completed" | "active" | "pending" | "cancelled";
	budget?: "under_1000" | "1000_6000" | "6000_10000" | "over_10000";
	sort?: "date" | "budget" | "rating";
	date_range?: "30_days" | "3_months" | "year";
}

export const getEngagements = async (page: number, signal?: AbortSignal, jobId?: string, filters?: EngagementFilters) =>
	(await api.get<Page<Engagement>>("/jobs/engagements/", { params: { page, ...(jobId ? { job_id: jobId } : {}), ...filters }, signal })).data;

export const getEngagement = async (id: string, signal?: AbortSignal) =>
	(await api.get<Engagement>(`/jobs/engagements/${encodeURIComponent(id)}/`, { signal })).data;

export const updateEngagement = async (id: string, action: string, payload?: FormData | { revision_instructions: string }) =>
	(await api.post<Engagement>(`/jobs/engagements/${encodeURIComponent(id)}/${action}/`, payload, payload instanceof FormData ? { timeout: 120000 } : undefined)).data;

export const createEngagement = async (proposalId: string) =>
	(await api.post<Engagement>("/jobs/engagements/", { proposal_id: proposalId })).data;

export const closeJobHiring = async (jobId: string) =>
	(await api.post(`/jobs/jobs/${encodeURIComponent(jobId)}/close-hiring/`)).data;

export const reviewEngagement = async (id: string, rating: number, comment: string) =>
	(await api.post(`/jobs/engagements/${encodeURIComponent(id)}/review/`, { rating, comment })).data;
export const getDeliverableAttachment = async (id: string, attachmentId: string) => (await api.get<Blob>(`/jobs/engagements/${encodeURIComponent(id)}/deliverable-attachments/${encodeURIComponent(attachmentId)}/`, {responseType: "blob"})).data;

