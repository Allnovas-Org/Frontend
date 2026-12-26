import { apiRequest } from "./client";

const base = "/api/v1/learning/student/internships/";

export interface Internship {
  id: string;
  title: string;
  company_name: string;
  category: string;
  location: string;
  work_mode: string;
  compensation_type: string;
  stipend_min: string | null;
  stipend_max: string | null;
  currency: string;
  duration_weeks: number;
  weekly_hours: number;
  openings: number;
  required_skills: string[];
  deadline: string;
  published_at: string | null;
  saved: boolean;
  applied: boolean;
  closing_soon: boolean;
  match_percent: number | null;
  matched_skills: string[];
  missing_skills: string[];
  description?: string;
  responsibilities?: string;
  requirements?: string;
}

export interface InternshipStats {
  open_roles: number;
  new_this_week: number;
  saved_roles: number;
  applications: number;
  under_review: number;
  interviews: number;
  offers: number;
  active_placements: number;
  completed: number;
  has_profile_skills: boolean;
}

export interface InternshipApplication {
  id: string;
  internship_id: string;
  title: string;
  company_name: string;
  status: string;
  status_label: string;
  submitted_at: string;
  updated_at: string;
  cover_letter?: string;
  portfolio_url?: string;
  history?: {
    status: string;
    previous_status: string;
    message: string;
    created_at: string;
  }[];
}

export interface InternshipPage<T> {
  count: number;
  page: number;
  page_size: number;
  results: T[];
}

function read<T>(path: string, signal?: AbortSignal) {
  return apiRequest<T>(base + path, {
    includeCookies: true,
    signal,
  });
}

async function write<T>(path: string, body: object) {
  const csrf = await apiRequest<{ csrf_token: string }>(
    "/api/v1/learning/session/csrf/",
    { includeCookies: true },
  );

  if (!csrf.csrf_token) {
    throw new Error("Secure session unavailable.");
  }

  return apiRequest<T>(base + path, {
    method: "POST",
    body,
    csrfToken: csrf.csrf_token,
    includeCookies: true,
  });
}

export const internshipApi = {
  dashboard: (signal?: AbortSignal) =>
    read<InternshipStats>("dashboard/", signal),

  list: (params: URLSearchParams, signal?: AbortSignal) =>
    read<InternshipPage<Internship>>(
      `opportunities/?${params}`, signal,
    ),

  detail: (id: string, signal?: AbortSignal) =>
    read<Internship>(
      `opportunities/${encodeURIComponent(id)}/`, signal,
    ),

  bookmark: (id: string, saved: boolean) =>
    write<{ id: string; saved: boolean }>(
      `opportunities/${encodeURIComponent(id)}/bookmark/`,
      { saved },
    ),

  apply: (id: string, cover_letter: string, portfolio_url: string) =>
    write<InternshipApplication>(
      `opportunities/${encodeURIComponent(id)}/apply/`,
      { cover_letter, portfolio_url },
    ),

  applications: (page = 1, signal?: AbortSignal) =>
    read<InternshipPage<InternshipApplication>>(
      `applications/?page=${page}`, signal,
    ),

  application: (id: string, signal?: AbortSignal) =>
    read<InternshipApplication>(
      `applications/${encodeURIComponent(id)}/`, signal,
    ),

  action: (id: string, action: "withdraw" | "accept" | "decline") =>
    write<InternshipApplication>(
      `applications/${encodeURIComponent(id)}/action/`,
      { action },
    ),
};
