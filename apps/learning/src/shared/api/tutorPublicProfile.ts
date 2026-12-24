import { apiRequest } from "./client";

export type TutorPublicProfile = {
  biography: string;
  location: string;
  editable: boolean;
  published_courses: number;
};

const endpoint = "/api/v1/learning/tutor/public-profile/";

export const tutorPublicProfileApi = {
  async uploadPhoto(file: File) {
    const csrf = await apiRequest<{ csrf_token: string }>(
      "/api/v1/learning/session/csrf/",
      { includeCookies: true },
    );

    if (!csrf.csrf_token) {
      throw new Error("Secure session unavailable.");
    }

    const body = new FormData();
    body.append("kind", "profile_photo");
    body.append("file", file);

    return apiRequest<unknown>(
      "/api/v1/learning/tutor/application/documents/",
      {
        method: "POST",
        includeCookies: true,
        csrfToken: csrf.csrf_token,
        body,
      },
    );
  },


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
