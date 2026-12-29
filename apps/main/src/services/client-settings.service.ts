import { api } from "../lib/axios";

export interface NotificationSettings {
	newMessages: boolean;
	projectProposals: boolean;
	paymentUpdates: boolean;
	newReviews: boolean;
	marketingEmails: boolean;
	weeklyDigest: boolean;
	emailNotifications: boolean;
	pushNotifications: boolean;
	smsAlerts: boolean;
}

export interface ClientPreferences {
	theme: string;
	language: string;
	timezone: string;
	showOnlineStatus: boolean;
	allowProfileSearch: boolean;
}

export interface ClientSettings {
	notifications: NotificationSettings;
	preferences: ClientPreferences;
}

export interface ClientSession {
	id: number;
	label: string;
	created_at: string;
	expires_at: string;
	current: boolean;
}

export const clientTimezones = [
	"Pacific Time (PST)",
	"Mountain Time (MST)",
	"Central Time (CST)",
	"Eastern Time (EST)",
	"UTC",
	"West Africa Time (WAT)",
	"East Africa Time (EAT)",
	"Central Africa Time (CAT)",
	"Greenwich Mean Time (GMT)",
	"Central European Time (CET)",
	"India Standard Time (IST)",
	"China Standard Time (CST)",
	"Japan Standard Time (JST)",
	"Australian Eastern Time (AET)",
] as const;

export const getClientSettings = async (signal?: AbortSignal): Promise<ClientSettings> =>
	(await api.get<ClientSettings>("/client/settings/", { signal })).data;

export const updateClientSettings = async (payload: Partial<ClientSettings> & { emailConsent?: boolean }): Promise<ClientSettings> =>
	(await api.patch<ClientSettings>("/client/settings/", payload)).data;

export const getFreelancerSettings = async (signal?: AbortSignal): Promise<ClientSettings> =>
	(await api.get<ClientSettings>("/freelance/settings/", { signal })).data;

export const updateFreelancerSettings = async (
    payload: Partial<ClientSettings> & { emailConsent?: boolean }
): Promise<ClientSettings> =>
	(await api.patch<ClientSettings>("/freelance/settings/", payload)).data;

export const getClientSettingsPhoto = async (): Promise<Blob | null> => {
	try {
		return (await api.get<Blob>("/client/settings/photo/", { responseType: "blob" })).data;
	} catch (error) {
		if (error && typeof error === "object" && "status" in error && error.status === 404) {
			return null;
		}
		throw error;
	}
};

export const uploadClientSettingsPhoto = async (photo: File): Promise<void> => {
	const formData = new FormData();
	formData.append("photo", photo);
	await api.post("/client/settings/photo/", formData);
};

export const changeClientPassword = async (currentPassword: string, newPassword: string, confirmPassword: string): Promise<void> => {
	await api.post("/client/settings/password/", {
		current_password: currentPassword,
		new_password: newPassword,
		confirm_password: confirmPassword,
	});
};

export const getClientSessions = async (signal?: AbortSignal): Promise<ClientSession[]> =>
	(await api.get<ClientSession[]>("/client/settings/sessions/", { signal })).data;

export const revokeClientSession = async (sessionId: number): Promise<void> => {
	await api.delete(`/client/settings/sessions/${sessionId}/`);
};

export const changeFreelancerPassword = async (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
): Promise<void> => {
    await api.post("/freelance/settings/password/", {
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
    });
};

export const getFreelancerSessions = async (
    signal?: AbortSignal
): Promise<ClientSession[]> =>
    (await api.get<ClientSession[]>(
        "/freelance/settings/sessions/",
        { signal }
    )).data;

export const revokeFreelancerSession = async (
    sessionId: number
): Promise<void> => {
    await api.delete(
        `/freelance/settings/sessions/${sessionId}/`
    );
};
