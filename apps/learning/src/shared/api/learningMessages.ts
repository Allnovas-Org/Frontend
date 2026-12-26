import { apiRequest } from "./client";

const base = "/api/v1/learning/messaging/";

export type MessageFolder =
  "All" | "Unread" | "Pinned" | "Archived";

export interface LearningContact {
  member_id?: string;
  enrollment_id: string;
  name: string;
  course: string;
  course_id: string;
}

export interface LearningConversation extends LearningContact {
  id: string;
  preview: string;
  updated_at: string;
  unread: number;
  pinned: boolean;
  archived: boolean;
}

export interface LearningMessage {
  id: string;
  body: string;
  outgoing: boolean;
  created_at: string;
  read_at: string | null;
}

export interface MessagePage<T> {
  count: number;
  page: number;
  page_size: number;
  results: T[];
}

const conversationPath = (id: string) =>
  `${base}conversations/${encodeURIComponent(id)}/`;

async function csrfToken() {
  const response = await apiRequest<{ csrf_token: string }>(
    "/api/v1/learning/session/csrf/",
    { includeCookies: true },
  );
  if (!response.csrf_token) {
    throw new Error("Secure session unavailable.");
  }
  return response.csrf_token;
}

export const learningMessagesApi = {
  contacts(page = 1, signal?: AbortSignal) {
    return apiRequest<MessagePage<LearningContact>>(
      `${base}contacts/?page=${page}`,
      { includeCookies: true, signal },
    );
  },

  conversations(
    folder: MessageFolder = "All",
    search = "",
    page = 1,
    signal?: AbortSignal,
  ) {
    const params = new URLSearchParams({
      folder,
      search,
      page: String(page),
    });

    return apiRequest<MessagePage<LearningConversation>>(
      `${base}conversations/?${params}`,
      { includeCookies: true, signal },
    );
  },

  async start(enrollmentId: string) {
    return apiRequest<LearningConversation>(
      `${base}conversations/`,
      {
        method: "POST",
        csrfToken: await csrfToken(),
        includeCookies: true,
        body: {
          enrollment_id: enrollmentId,
        },
      },
    );
  },

  messages(id: string, page = 1, signal?: AbortSignal) {
    return apiRequest<MessagePage<LearningMessage>>(
      `${conversationPath(id)}messages/?page=${page}`,
      { includeCookies: true, signal },
    );
  },

  async send(
    id: string,
    body: string,
    clientMessageId: string,
  ) {
    return apiRequest<LearningMessage>(
      `${conversationPath(id)}messages/`,
      {
        method: "POST",
        csrfToken: await csrfToken(),
        includeCookies: true,
        body: {
          body,
          client_message_id: clientMessageId,
        },
      },
    );
  },

  async markRead(id: string, messageIds: string[]) {
    return apiRequest<{ marked_read: number }>(
      `${conversationPath(id)}read/`,
      {
        method: "POST",
        csrfToken: await csrfToken(),
        includeCookies: true,
        body: {
          message_ids: messageIds,
        },
      },
    );
  },

  async preferences(
    id: string,
    values: {
      pinned?: boolean;
      archived?: boolean;
    },
  ) {
    return apiRequest<LearningConversation>(
      `${conversationPath(id)}preferences/`,
      {
        method: "PATCH",
        csrfToken: await csrfToken(),
        includeCookies: true,
        body: values,
      },
    );
  },
};
