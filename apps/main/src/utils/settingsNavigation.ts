export type SettingsUserRole = "Client" | "Freelancer" | undefined;

export const getAccountSettingsPath = (
	userType: SettingsUserRole,
	suffix = "",
): string => {
	if (userType !== "Client") return `/settings${suffix}`;
	return `/clients/settings${suffix === "/withdraw" ? "" : suffix}`;
};
