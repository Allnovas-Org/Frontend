import { apiRequest } from "./client";

const BASE = "/api/v1/learning/support/tickets/";

export interface SupportTicket {
  id: string;
  subject: string;
  platform: string;
  status: string;
  priority: string;
  created_at: string;
  message?: string;
  reply_count?: number;
  replies?: {
    id: string;
    sender: string;
    body: string;
    created_at: string;
  }[];
}

interface TicketPage {
  count: number;
  next: string | null;
  results: SupportTicket[];
}

async function write(
  path: string,
  body: object,
) {
  const csrf = await apiRequest<{ csrf_token: string }>(
    "/api/v1/learning/session/csrf/",
    { includeCookies: true },
  );

  if (!csrf.csrf_token) {
    throw new Error("Secure session unavailable.");
  }

  return apiRequest<SupportTicket>(BASE + path, {
    method: "POST",
    body,
    includeCookies: true,
    csrfToken: csrf.csrf_token,
  });
}

export const supportApi = {
  list: (page: number, signal?: AbortSignal) =>
    apiRequest<TicketPage>(BASE + `?page=${page}`, {
      includeCookies: true,
      signal,
    }),

  detail: (id: string) =>
    apiRequest<SupportTicket>(
      BASE + `${encodeURIComponent(id)}/`,
      { includeCookies: true },
    ),

  create: (subject: string, message: string) =>
    write("", {
      platform: "learning",
      subject,
      message,
    }),

  reply: (id: string, body: string) =>
    write(`${encodeURIComponent(id)}/reply/`, { body }),
};
