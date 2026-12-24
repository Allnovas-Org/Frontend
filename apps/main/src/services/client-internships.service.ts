import { api } from "../lib/axios";

const base = "/learning/employer/";

export interface InternshipDraft {
  title: string;
  category: string;
  description: string;
  responsibilities: string;
  requirements: string;
  required_skills: string[];
  location: string;
  work_mode: string;
  compensation_type: string;
  stipend_min: string | null;
  stipend_max: string | null;
  currency: string;
  duration_weeks: number;
  weekly_hours: number;
  openings: number;
  deadline: string;
}

export interface EmployerInternship extends InternshipDraft {
  id: string;
  company_name: string;
  status: string;
  status_label: string;
  review_feedback: string;
  application_count: number;
  created_at: string;
}

export interface Candidate {
  id: string;
  title: string;
  candidate_name: string;
  candidate_skills: string[];
  professional_headline: string;
  status: string;
  status_label: string;
  submitted_at: string;
  cover_letter?: string;
  portfolio_url?: string;
  history?: {
    status: string;
    previous_status: string;
    message: string;
    created_at: string;
  }[];
}

interface Page<T> {
  count: number;
  page: number;
  page_size: number;
  results: T[];
}

export const recruitmentApi = {
  list: async (page = 1, signal?: AbortSignal) =>
    (await api.get<Page<EmployerInternship>>(
      `${base}internships/`, { params: { page }, signal },
    )).data,

  create: async (payload: InternshipDraft) =>
    (await api.post<EmployerInternship>(
      `${base}internships/`, payload,
    )).data,

  update: async (id: string, payload: InternshipDraft) =>
    (await api.put<EmployerInternship>(
      `${base}internships/${encodeURIComponent(id)}/`, payload,
    )).data,

  listingAction: async (id: string, action: "submit" | "close") =>
    (await api.post<EmployerInternship>(
      `${base}internships/${encodeURIComponent(id)}/action/`,
      { action },
    )).data,

  candidates: async (id: string, page = 1, signal?: AbortSignal) =>
    (await api.get<Page<Candidate>>(
      `${base}internships/${encodeURIComponent(id)}/applications/`,
      { params: { page }, signal },
    )).data,

  candidate: async (id: string, signal?: AbortSignal) =>
    (await api.get<Candidate>(
      `${base}internship-applications/${encodeURIComponent(id)}/`,
      { signal },
    )).data,

  candidateAction: async (id: string, action: string, message: string) =>
    (await api.post<Candidate>(
      `${base}internship-applications/${encodeURIComponent(id)}/action/`,
      { action, message },
    )).data,
};
