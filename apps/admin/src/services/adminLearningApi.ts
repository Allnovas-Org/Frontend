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
  financialStatistics(signal?: AbortSignal) {
    return json(
      "/finances/statistics/", "GET", undefined, signal
    );
  },

  financialHistory(signal?: AbortSignal) {
    return json(
      "/finances/history/", "GET", undefined, signal
    );
  },

  financialTransactions(
    page = 1,
    search = "",
    stage = "",
    signal?: AbortSignal,
  ) {
    const params = new URLSearchParams({
      page: String(page),
    });

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (stage) {
      params.set("stage", stage);
    }

    return json(
      `/finances/transactions/?${params}`,
      "GET", undefined, signal
    );
  },

  financialTransaction(
    id: string,
    signal?: AbortSignal,
  ) {
    return json(
      `/finances/transactions/${segment(id)}/`,
      "GET", undefined, signal
    );
  },

  withdrawalSummary(signal?: AbortSignal) {
    return json(
      "/withdrawals/summary/", "GET", undefined, signal
    );
  },

  withdrawalRecords(
    page = 1,
    signal?: AbortSignal,
  ) {
    return json(
      `/withdrawals/?page=${segment(page)}`,
      "GET", undefined, signal
    );
  },

  withdrawalRecord(
    id: string,
    signal?: AbortSignal,
  ) {
    return json(
      `/withdrawals/${segment(id)}/`,
      "GET", undefined, signal
    );
  },

  internshipFinancialStatus(signal?: AbortSignal) {
    return json(
      "/internship-finances/status/",
      "GET", undefined, signal
    );
  },

  confirmPublicationMedia(
    courseId: string,
    lessonId: string,
    signal?: AbortSignal,
  ) {
    return json(
      `/publications/courses/${segment(courseId)}/media/${segment(lessonId)}/`,
      "POST",
      { confirmed: true },
      signal,
    );
  },

  publicationMedia(
    courseId: string,
    signal?: AbortSignal,
  ) {
    return json(
      `/publications/courses/${segment(courseId)}/media/`,
      "GET", undefined, signal
    );
  },

  async publicationMediaFile(
    courseId: string,
    lessonId: string,
    contentType: string,
    expectedSize: number,
    signal?: AbortSignal,
  ): Promise<Blob> {
    const allowed = [
      "video/mp4",
      "video/webm",
      "application/pdf",
    ];

    const limit = (
      contentType === "application/pdf" ? 5 : 8
    ) * 1024 * 1024;

    if (
      !allowed.includes(contentType) ||
      !Number.isSafeInteger(expectedSize) ||
      expectedSize <= 0 ||
      expectedSize > limit
    ) {
      throw new Error("Invalid lesson media.");
    }

    const response = await request(
      `/publications/courses/${segment(courseId)}/media/${segment(lessonId)}/`,
      "GET", undefined, signal
    );

    const mime = (
      response.headers.get("Content-Type") || ""
    ).split(";")[0].trim().toLowerCase();

    if (mime !== contentType) {
      throw new Error("Unexpected media format.");
    }

    const reader = response.body?.getReader();

    if (!reader) {
      throw new Error("Media response unavailable.");
    }

    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let size = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        size += value.byteLength;

        if (size > limit || size > expectedSize) {
          throw new Error("Media exceeds expected size.");
        }

        chunks.push(new Uint8Array(value));
      }
    } finally {
      await reader.cancel().catch(() => {});
      reader.releaseLock();
    }

    if (size !== expectedSize || signal?.aborted) {
      throw new Error("Incomplete media response.");
    }

    return new Blob(chunks, { type: contentType });
  },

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


export const adminCertificateApi = {
  statistics(signal?: AbortSignal) {
    return json(
      "/certificates/statistics/",
      "GET", undefined, signal
    );
  },

  eligibility(
    page: number,
    kind: "course" | "path",
    search: string,
    signal?: AbortSignal,
    status = "",
  ) {
    const query = new URLSearchParams({
      page: String(page), kind, search, status,
    });

    return json(
      `/certificates/eligibility/?${query}`,
      "GET", undefined, signal
    );
  },

  issue(
    kind: "course" | "path",
    enrollmentId: string,
  ) {
    return json(
      "/certificates/issue/",
      "POST",
      {
        kind,
        enrollment_id: enrollmentId,
      }
    );
  },

  list(
    page: number,
    search: string,
    status: string,
    kind: string,
    signal?: AbortSignal,
  ) {
    const query = new URLSearchParams({
      page: String(page), search, status, kind,
    });

    return json(
      `/certificates/?${query}`,
      "GET", undefined, signal
    );
  },

  detail(id: string, signal?: AbortSignal) {
    return json(
      `/certificates/${segment(id)}/`,
      "GET", undefined, signal
    );
  },

  audit(id: string, page = 1, signal?: AbortSignal) {
    return json(
      `/certificates/${segment(id)}/audit/?page=${page}`,
      "GET", undefined, signal
    );
  },

  revoke(id: string, reason: string) {
    return json(
      `/certificates/${segment(id)}/revoke/`,
      "POST", { reason }
    );
  },

  async download(id: string, signal?: AbortSignal) {
    const response = await request(
      `/certificates/${segment(id)}/download/`,
      "GET", undefined, signal
    );

    if (
      response.headers.get("Content-Type")
        ?.split(";")[0].trim() !== "application/pdf"
    ) {
      throw new Error("Invalid certificate response.");
    }

    const blob = await response.blob();

    if (blob.size > 10 * 1024 * 1024) {
      throw new Error("Certificate exceeds the permitted size.");
    }

    return blob;
  },
};

export const adminInternshipApi = {
  list(status = "", page = 1, signal?: AbortSignal) {
    const query = new URLSearchParams({
      page: String(page),
    });

    if (status) query.set("status", status);

    return json(
      `/internships/?${query}`,
      "GET", undefined, signal
    );
  },

  detail(id: string, signal?: AbortSignal) {
    return json(
      `/internships/${segment(id)}/`,
      "GET", undefined, signal
    );
  },

  review(
    id: string,
    action: "approve" | "reject" | "close",
    feedback: string,
  ) {
    return json(
      `/internships/${segment(id)}/`,
      "POST",
      { action, feedback }
    );
  },
};
