export interface ApiFailure {
	message?: string;
	status?: number;
	data?: unknown;
	retryAfterSeconds?: number;
}

export const hasRetryAfter = (error: unknown): boolean => {
	const failure =
		error && typeof error === "object" ? (error as ApiFailure) : {};
	return (
		typeof failure.retryAfterSeconds === "number" &&
		Number.isFinite(failure.retryAfterSeconds) &&
		failure.retryAfterSeconds >= 0
	);
};

export const getRetryAfterSeconds = (error: unknown): number => {
	const failure =
		error && typeof error === "object" ? (error as ApiFailure) : {};
	return typeof failure.retryAfterSeconds === "number" &&
		Number.isFinite(failure.retryAfterSeconds)
		? Math.max(0, Math.ceil(failure.retryAfterSeconds))
		: 0;
};

const getValidationMessage = (data: unknown): string | undefined => {
	if (!data || typeof data !== "object" || Array.isArray(data)) return undefined;
	const entries = Object.entries(data).flatMap(([field, value]) => {
		const messages = Array.isArray(value) ? value : [value];
		const label = field === "non_field_errors"
			? "Request"
			: field.replace(/_/g, " ");
		return messages
			.filter((message): message is string => typeof message === "string")
			.map((message) => `${label}: ${message}`);
	});
	return entries.length ? entries.join(" ") : undefined;
};

export const getApiErrorMessage = (
	error: unknown,
	fallback: string,
): string => {
	const failure =
		error && typeof error === "object" ? (error as ApiFailure) : {};
	if (failure.status === 429) {
		const retryAfter = getRetryAfterSeconds(error);
		return retryAfter
			? `Too many attempts. Please try again in ${retryAfter} seconds.`
			: "Too many attempts. Please wait before trying again.";
	}
	if (failure.status === 400) {
		return getValidationMessage(failure.data) ||
			failure.message ||
			"Please check the information and try again.";
	}
	if (failure.status === 401) {
		return failure.message || "The code or credentials are invalid or expired.";
	}
	if (failure.status === 403) {
		return failure.message || "You are not allowed to perform this action.";
	}
	return failure.message || fallback;
};

export const getGenericAuthErrorMessage = (
	error: unknown,
	fallback: string,
): string => {
	const failure =
		error && typeof error === "object" ? (error as ApiFailure) : {};
	if (failure.status === 429) {
		return getApiErrorMessage(error, fallback);
	}
	return fallback;
};
