import { apiRequest } from "./client";

const BASE = "/api/v1/learning/settings/";

export interface AccountSettings {
  email: string;
  first_name: string;
  last_name: string;
  country_code: string;
  phone_number: string;
  country: string;
  role: "student" | "tutor";
  created_at: string;
}

export interface PersonalSettings {
  course_notifications: boolean;
  message_notifications: boolean;
  community_notifications: boolean;
  internship_notifications: boolean;
  mentorship_notifications: boolean;
  review_notifications: boolean;
  language: "en-US" | "en-GB";
  timezone: string;
}

export interface SecuritySettings {
  active_learning_sessions: number;
  current_session_expires_at: string;
}

async function read<T>(
  path: string,
  signal?: AbortSignal,
) {
  return apiRequest<T>(BASE + path, {
    includeCookies: true,
    signal,
  });
}

async function update<T>(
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

  return apiRequest<T>(BASE + path, {
    method: "PATCH",
    body,
    includeCookies: true,
    csrfToken: csrf.csrf_token,
  });
}

export const learningSettingsApi = {
  account: (signal?: AbortSignal) =>
    read<AccountSettings>("account/", signal),

  preferences: (signal?: AbortSignal) =>
    read<PersonalSettings>("preferences/", signal),

  security: (signal?: AbortSignal) =>
    read<SecuritySettings>("security/", signal),

  saveAccount: (
    values: Pick<AccountSettings,
      "country_code" | "phone_number" | "country">
  ) => update<AccountSettings>("account/", values),

  savePreferences: (values: Partial<PersonalSettings>) =>
    update<PersonalSettings>("preferences/", values),
};
