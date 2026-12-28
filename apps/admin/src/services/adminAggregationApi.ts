import {
  clearAdminSession,
  getAdminSession,
} from "../auth/adminAuth";
import { AdminAuthenticationError } from "./adminDashboardApi";
import { adminApiUrl } from "./adminApiConfig";

export interface ImportedOpportunity {
  id: string;
  source: string;
  title: string;
  company_name: string;
  enabled: boolean;
  currently_available: boolean;
  can_moderate: boolean;
  expires_at: string;
  last_seen_at: string;
}

export interface ImportRun {
  id: number;
  source: string;
  status: string;
  fetched: number;
  created: number;
  updated: number;
  expired: number;
  started_at: string;
  finished_at: string | null;
  error: string;
}

interface Page<T> {
  count: number;
  results: T[];
}

export class AggregationApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAdminSession()?.accessToken;

  if (!token) {
    clearAdminSession();
    throw new AdminAuthenticationError();
  }

  const response = await fetch(adminApiUrl(path), {
    ...options,
    redirect: "error",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      ...(options.body
        ? { "Content-Type": "application/json" }
        : {}),
    },
  });

  if (response.status === 401) {
    clearAdminSession();
    throw new AdminAuthenticationError();
  }

  if (!response.ok) {
    throw new AggregationApiError(
      response.status,
      `Opportunity management request failed (${response.status}).`,
    );
  }

  return response.json() as Promise<T>;
}

export async function fetchImportedOpportunities(
  page: number,
  search: string,
  status: string,
  signal?: AbortSignal,
): Promise<Page<ImportedOpportunity>> {
  const params = new URLSearchParams({
    page: String(page),
    page_size: "20",
  });

  if (search.trim()) {
    params.set("search", search.trim());
  }

  if (status) {
    params.set("status", status);
  }

  return request(
    `/api/v1/admin/imported-jobs/?${params}`,
    { signal },
  );
}

export async function fetchImportRuns(
  page: number,
  signal?: AbortSignal,
): Promise<Page<ImportRun>> {
  const params = new URLSearchParams({
    page: String(page),
    page_size: "10",
  });

  return request(
    `/api/v1/admin/job-sync-runs/?${params}`,
    { signal },
  );
}

export async function moderateImportedOpportunity(
  id: string,
  enabled: boolean,
): Promise<ImportedOpportunity> {
  return request(
    `/api/v1/admin/imported-jobs/${encodeURIComponent(id)}/`,
    {
      method: "PATCH",
      body: JSON.stringify({ enabled }),
    },
  );
}
