import { api } from "../lib/axios";

export interface BetaSessionStatus {
	private_beta_enabled: boolean;
	active: boolean;
	expires_at: string | null;
}

interface BetaValidationResponse {
	message: string;
	session_token: string;
	session_header: string;
	expires_at: string;
}

export const betaSessionAllowsAccess = (
	status: BetaSessionStatus,
	hasSession: boolean,
	now = Date.now(),
): boolean => !status.private_beta_enabled ||
	(status.active && hasSession && (status.expires_at === null || Date.parse(status.expires_at) > now));

export const betaValidationErrorMessage = (error: unknown): string => {
	const status = error && typeof error === "object" && "status" in error ? error.status : undefined;
	if (status === 400) return "This access code is invalid or has expired. Please try again.";
	if (status === 429) return "Too many attempts. Please wait a moment before trying again.";
	return "We couldn't connect or verify your access. Please check your connection and try again.";
};

export const getBetaSessionStatus = async (): Promise<BetaSessionStatus> => {
	const { data } = await api.get<BetaSessionStatus>("/auth/beta/access/session/");
	if (typeof data?.private_beta_enabled !== "boolean" ||
		typeof data.active !== "boolean" ||
		(data.expires_at !== null && (typeof data.expires_at !== "string" || !Number.isFinite(Date.parse(data.expires_at))))) {
		throw new Error("Invalid beta session response.");
	}
	return data;
};

export const validateBetaAccess = async (code: string): Promise<BetaValidationResponse> => {
	const { data } = await api.post<BetaValidationResponse>("/auth/beta/access/validate/", { code });
	if (typeof data?.session_token !== "string" || !data.session_token ||
		data.session_header !== "X-Beta-Session" ||
		typeof data.expires_at !== "string" || !Number.isFinite(Date.parse(data.expires_at)) ||
		Date.parse(data.expires_at) <= Date.now()) {
		throw new Error("Invalid beta validation response.");
	}
	return data;
};

export const leaveBetaSession = async (): Promise<void> => {
	await api.delete("/auth/beta/access/session/");
};
