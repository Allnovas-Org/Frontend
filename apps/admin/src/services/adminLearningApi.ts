import {
  clearAdminSession,
  getAdminSession,
} from "../auth/adminAuth";

import { adminApiUrl } from "./adminApiConfig";

const BASE = "/api/v1/learning/admin";

export type PublicationKind = "courses" | "paths";

export type TutorDecision =
  | "approved"
  | "corrections_required"
  | "rejected";

export type PublicationDecision =
  | "published"
  | "corrections_required"
  | "rejected";

export type VerificationKind =
  | "identity"
  | "professional";

async function request(
  path: string,
  method = "GET",
  body?: unknown,
  signal?: AbortSignal,
): Promise<Response> {
  const token = getAdminSession()?.accessToken;

  if (!token) {
    throw new Error("Please sign in again.");
  }

  const url = new URL(adminApiUrl(`${BASE}${path}`));

  if (url.protocol !== "https:") {
    throw new Error("Secure API connection required.");
  }

  const response = await fetch(url.toString(), {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      ...(body !== undefined
        ? { "Content-Type": "application/json" }
        : {}),
    },
    body: body === undefined
      ? undefined
      : JSON.stringify(body),
    credentials: "omit",
    cache: "no-store",
    redirect: "error",
    signal,
  });

  if (response.status === 401) {
    clearAdminSession();
    throw new Error("Session expired. Please sign in again.");
  }

  if (response.status === 403) {
    throw new Error(
      "You do not have permission to perform this action."
    );
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    const message =
      typeof error?.detail === "string"
        ? error.detail
        : `Request failed (HTTP ${response.status}).`;

    throw new Error(message);
  }

  return response;
}

async function json(
  path: string,
  method = "GET",
  body?: unknown,
  signal?: AbortSignal,
) {
  const response = await request(
    path, method, body, signal
  );

  return response.json();
}

function segment(value: string | number) {
  return encodeURIComponent(String(value));
}

export const adminLearningApi = {
  tutorApplications(
    status = "submitted",
    page = 1,
    signal?: AbortSignal,
  ) {
    const query = new URLSearchParams({
      status,
      page: String(page),
    });

    return json(
      `/tutor-applications/?${query}`,
      "GET", undefined, signal
    );
  },

  tutorApplication(
    id: number,
    signal?: AbortSignal,
  ) {
    return json(
      `/tutor-applications/${segment(id)}/`,
      "GET", undefined, signal
    );
  },

  async tutorDocument(
    applicationId: number,
    documentId: number,
    signal?: AbortSignal,
  ): Promise<Blob> {
    const response = await request(
      `/tutor-applications/${segment(applicationId)}/documents/${segment(documentId)}/`,
      "GET", undefined, signal
    );

    const blob = await response.blob();

    if (blob.size > 10 * 1024 * 1024) {
      throw new Error("Document exceeds the permitted size.");
    }

    return blob;
  },

  verifyTutor(
    id: number,
    kind: VerificationKind,
    verified: boolean,
    documentIds: number[],
    reason: string,
  ) {
    return json(
      `/tutor-applications/${segment(id)}/verification/`,
      "POST",
      {
        kind,
        verified,
        document_ids: documentIds,
        reason,
      }
    );
  },

  reviewTutor(
    id: number,
    decision: TutorDecision,
    feedback: string,
  ) {
    return json(
      `/tutor-applications/${segment(id)}/review/`,
      "POST",
      { decision, feedback }
    );
  },

  publications(
    kind: PublicationKind,
    status = "under_review",
    page = 1,
    signal?: AbortSignal,
  ) {
    const query = new URLSearchParams({
      status,
      page: String(page),
    });

    return json(
      `/publications/${kind}/?${query}`,
      "GET", undefined, signal
    );
  },

  publication(
    kind: PublicationKind,
    id: string,
    signal?: AbortSignal,
  ) {
    return json(
      `/publications/${kind}/${segment(id)}/`,
      "GET", undefined, signal
    );
  },

  reviewPublication(
    kind: PublicationKind,
    id: string,
    decision: PublicationDecision,
    feedback: string,
  ) {
    return json(
      `/publications/${kind}/${segment(id)}/review/`,
      "POST",
      { decision, feedback }
    );
  },
};
