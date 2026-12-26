import { apiRequest } from "./client";

const BASE = "/api/v1/learning/";

export interface CourseReview {
  id: string;
  course_id: string;
  course: string;
  student_name: string;
  rating: number;
  body: string;
  reply: string;
  replied_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReviewStatistics {
  total: number;
  average: number | null;
  positive_percentage: number | null;
  unreplied: number;
  breakdown: Record<string, number>;
}

export interface ReviewPage {
  statistics: ReviewStatistics;
  count: number;
  next: boolean;
  previous: boolean;
  results: CourseReview[];
}

export interface StudentReviewState {
  eligible: boolean;
  review: CourseReview | null;
}

async function write<T>(path: string, body: object) {
  const csrf = await apiRequest<{ csrf_token: string }>(
    BASE + "session/csrf/",
    { includeCookies: true },
  );

  if (!csrf.csrf_token) {
    throw new Error("Secure session unavailable.");
  }

  return apiRequest<T>(BASE + path, {
    method: "POST",
    body,
    includeCookies: true,
    csrfToken: csrf.csrf_token,
  });
}

export const learningReviewsApi = {
  tutorReviews(
    filter = "all",
    page = 1,
    signal?: AbortSignal,
  ) {
    return apiRequest<ReviewPage>(
      BASE + `tutor/reviews/?filter=${encodeURIComponent(filter)}&page=${page}`,
      { includeCookies: true, signal },
    );
  },

  reply(id: string, reply: string) {
    return write<CourseReview>(
      `tutor/reviews/${encodeURIComponent(id)}/reply/`,
      { reply },
    );
  },

  studentReview(courseId: string, signal?: AbortSignal) {
    return apiRequest<StudentReviewState>(
      BASE + `student/courses/${encodeURIComponent(courseId)}/review/`,
      { includeCookies: true, signal },
    );
  },

  submit(courseId: string, rating: number, body: string) {
    return write<CourseReview>(
      `student/courses/${encodeURIComponent(courseId)}/review/`,
      { rating, body },
    );
  },
};
