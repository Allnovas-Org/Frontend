export const getResponsibilityText = (value: unknown): string | undefined =>
	typeof value === "string" && value.trim() ? value : undefined;

export const getResponsibilityItems = (value: unknown): string[] =>
	Array.isArray(value)
		? value.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
		: [];
