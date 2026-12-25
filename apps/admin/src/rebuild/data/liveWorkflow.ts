import { request } from "./liveAccount";

export interface WorkflowPage<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface LiveProject {
  id: string;
  title: string;
  description: string;
  status: string;
  category: string;
  budget: string | number | null;
  currency: string;
  client_name: string | null;
  company_name: string | null;
  proposal_count: number;
  created_at: string;
  updated_at: string;
}

export interface LiveApplication {
  id: string;
  applicant_name: string;
  status: string;
  project_id?: string;
  project_title?: string;
  internship?: string;
  internship_title?: string;
  company_name?: string;
  engagement_status?: string | null;
  proposed_amount?: string;
  currency?: string;
  duration?: string;
  created_at?: string;
  submitted_at?: string;
  updated_at: string;
  cover_letter?: string;
  portfolio_url?: string;
  history?: {
    previous_status: string;
    new_status: string;
    created_at: string;
  }[];
}

function query(page: number, search = "", status = "") {
  const params = new URLSearchParams({
    page: String(page),
    page_size: "20",
  });

  if (search.trim()) params.set("search", search.trim());
  if (status) params.set("status", status);

  return params.toString();
}

export const liveWorkflow = {
  projects(page = 1, search = "", status = "", signal?: AbortSignal) {
    return request<WorkflowPage<LiveProject>>(
      `/api/v1/admin/projects/?${query(page, search, status)}`,
      { signal }
    );
  },

  project(id: string, signal?: AbortSignal) {
    return request<LiveProject>(
      `/api/v1/admin/projects/${encodeURIComponent(id)}/`,
      { signal }
    );
  },

  applications(
    kind: "students" | "freelancers",
    page = 1,
    search = "",
    status = "",
    signal?: AbortSignal
  ) {
    return request<WorkflowPage<LiveApplication>>(
      `/api/v1/admin/applications/${kind}/?${query(page, search, status)}`,
      { signal }
    );
  },

  application(
    kind: "students" | "freelancers",
    id: string,
    signal?: AbortSignal
  ) {
    return request<LiveApplication>(
      `/api/v1/admin/applications/${kind}/${encodeURIComponent(id)}/`,
      { signal }
    );
  },
};
