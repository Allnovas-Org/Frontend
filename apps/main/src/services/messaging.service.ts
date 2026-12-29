import { api } from "../lib/axios";

export interface MessagingUser {
	id: string;
	username: string;
	first_name: string;
	last_name: string;
	profile_picture?: string | null;
}

export interface MessagingMessage {
	id: string;
	sender_id: string;
	sender_username: string;
	body: string;
	created_at: string;
	read_at: string | null;
	client_message_id?: string | null;
	attachments?: MessagingAttachment[];
}

export interface MessagingAttachment {
	id: string;
	original_name: string;
	content_type: string;
	size: number;
	kind: "image" | "video" | "audio" | "file";
	created_at: string;
}

export interface OutgoingAttachment {
	file: File;
	voice: boolean;
}

export const attachmentSize = (bytes: number) => bytes < 1024 * 1024
	? `${Math.max(1, Math.ceil(bytes / 1024))} KB`
	: `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

export interface Conversation {
	id: string;
	job_id: string | null;
	job_title: string;
	other_user: MessagingUser;
	latest_message: MessagingMessage | null;
	unread_count: number;
	is_pinned: boolean;
	is_archived: boolean;
	created_at: string;
	updated_at: string;
}

export interface PaginatedResponse<T> {
	count: number;
	next: string | null;
	previous: string | null;
	results: T[];
	order?: string;
}

export type ConversationTab = "all" | "unread" | "pinned" | "archived";

export const listConversations = async (
	tab: ConversationTab,
	search = "",
	page = 1,
): Promise<PaginatedResponse<Conversation>> => {
	const response = await api.get<PaginatedResponse<Conversation>>(
		"/messages/conversations/",
		{ params: { tab, search: search || undefined, page } },
	);
	return response.data;
};

export const getConversation = async (id: string): Promise<Conversation> => {
	const response = await api.get<Conversation>(
		`/messages/conversations/${id}/`,
	);
	return response.data;
};

export const createConversation = async (
	jobId: string,
): Promise<Conversation> => {
	const response = await api.post<Conversation>(
		"/messages/conversations/",
		{ job_id: jobId },
	);
	return response.data;
};

export interface MessagePage {
	messages: MessagingMessage[];
	olderCursor: string | null;
}

export const listMessages = async (
	conversationId: string,
	cursor: string | null = null,
	signal?: AbortSignal,
): Promise<MessagePage> => {
	const url = `/messages/conversations/${conversationId}/messages/`;
	const legacyPage = cursor?.startsWith("page:")
		? Number(cursor.slice(5))
		: null;
	const response = await api.get<PaginatedResponse<MessagingMessage>>(url, {
		params: legacyPage
			? { page: legacyPage, page_size: 50 }
			: { order: "latest", before: cursor || undefined, page_size: 50 },
		signal,
	});
	const data = response.data;
	if (data.order === "latest") {
		return {
			messages: data.results,
			olderCursor: data.next && data.results.length
				? data.results[data.results.length - 1].id
				: null,
		};
	}

	// Older servers paginate in ascending order and ignore the "order" parameter.
	const lastPage = Math.max(1, Math.ceil(data.count / 50));
	const page = legacyPage ?? lastPage;
	const results = !legacyPage && lastPage > 1
		? (await api.get<PaginatedResponse<MessagingMessage>>(url, {
				params: { page: lastPage, page_size: 50 },
				signal,
			})).data.results
		: data.results;
	return { messages: results, olderCursor: page > 1 ? `page:${page - 1}` : null };
};

export const sendMessage = async (
	conversationId: string,
	body: string,
	attachments: OutgoingAttachment[],
	clientMessageId: string,
	signal: AbortSignal,
	onProgress: (progress: number) => void,
): Promise<MessagingMessage> => {
	const payload = new FormData();
	payload.set("body", body);
	payload.set("client_message_id", clientMessageId);
	for (const attachment of attachments) {
		payload.append(attachment.voice ? "voice_files" : "attachments", attachment.file);
	}
	const response = await api.post<MessagingMessage>(
		`/messages/conversations/${conversationId}/messages/`,
		payload,
		{
			signal,
			timeout: attachments.length > 0 ? 300000 : 20000,
            onUploadProgress: attachments.length > 0
                ? (event) => {
                    if (event.total) {
                        onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
                    }
                }
                : undefined,
		},
	);
	return response.data;
};

export const listAttachments = async (
	conversationId: string,
	page: number,
	signal?: AbortSignal,
): Promise<PaginatedResponse<MessagingAttachment>> => {
	const response = await api.get<PaginatedResponse<MessagingAttachment>>(
		`/messages/conversations/${conversationId}/attachments/`,
		{ params: { page }, signal },
	);
	return response.data;
};

export const getAttachment = async (
	conversationId: string,
	attachmentId: string,
	preview: boolean,
	signal?: AbortSignal,
): Promise<Blob> => {
	const response = await api.get<Blob>(
		`/messages/conversations/${conversationId}/attachments/${attachmentId}/${preview ? "preview" : "download"}/`,
		{ responseType: "blob", signal },
	);
	return response.data;
};

export const markConversationRead = async (
	conversationId: string,
): Promise<void> => {
	await api.post(`/messages/conversations/${conversationId}/read/`);
};

export const markConversationUnread = async (
	conversationId: string,
): Promise<void> => {
	await api.post(`/messages/conversations/${conversationId}/unread/`);
};

export const updateConversationPreferences = async (
	conversationId: string,
	preferences: { is_pinned?: boolean; is_archived?: boolean },
): Promise<{ is_pinned: boolean; is_archived: boolean }> => {
	const response = await api.post(
		`/messages/conversations/${conversationId}/preferences/`,
		preferences,
	);
	return response.data;
};
export const createDirectConversation = async (
  freelancerId: string,
): Promise<Conversation> => {
  const response = await api.post<Conversation>(
    "/messages/conversations/direct/",
    { freelancer_id: freelancerId },
  );

  return response.data;
};