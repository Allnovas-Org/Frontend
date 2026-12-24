import { apiRequest } from "./client";

export type TutorPublicProfile = {
  biography: string;
  location: string;
  editable: boolean;
};

const endpoint = "/api/v1/learning/tutor/public-profile/";

export const tutorPublicProfileApi = {
  get(signal?: AbortSignal) {
    return apiRequest<TutorPublicProfile>(endpoint, {
      includeCookies: true,
      signal,
    });
  },

  async save(
    body: Partial<Pick<TutorPublicProfile, "biography" | "location">>
  ) {
    const csrf = await apiRequest<{ csrf_token: string }>(
      "/api/v1/learning/session/csrf/",
      { includeCookies: true },
    );

    return apiRequest<TutorPublicProfile>(endpoint, {
      method: "PATCH",
      includeCookies: true,
      csrfToken: csrf.csrf_token,
      body,
    });
  },
};
