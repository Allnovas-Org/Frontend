const BETA_SESSION_KEY = "beta-session-token";

export const getBetaSession = (): string | null =>
	sessionStorage.getItem(BETA_SESSION_KEY);

export const storeBetaSession = (token: string): void => {
	sessionStorage.setItem(BETA_SESSION_KEY, token);
};

export const clearBetaSession = (): void => {
	sessionStorage.removeItem(BETA_SESSION_KEY);
};

export const BETA_ACCESS_REQUIRED = "beta:access-required";
export const BETA_FINANCIAL_RESTRICTED = "beta:financial-restricted";
