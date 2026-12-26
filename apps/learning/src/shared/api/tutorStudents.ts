import { apiRequest } from "./client";

const base = "/api/v1/learning/tutor/students/";

export interface TutorStudentRecord {
  id: string;
  student_id: string;
  name: string;
  email: string;
  course_id: string;
  course: string;
  progress: number;
  completed_lessons: number;
  total_lessons: number;
  enrolled_at: string;
  last_active: string;
  last_lesson_completed_at: string | null;
  status: "Active" | "At Risk" | "Completed";
  access_type: string;
}

export interface TutorStudentDetail extends TutorStudentRecord {
  total_modules: number;
  completed_modules: number;
  activity: {
    id: string;
    title: string;
    type: string;
    date: string;
  }[];
}

export interface TutorStudentPage {
  statistics: {
    total_students: number;
    total_enrollments: number;
    active: number;
    at_risk: number;
    completed: number;
  };
  courses: { id: string; title: string }[];
  count: number;
  page: number;
  page_size: number;
  results: TutorStudentRecord[];
  inactivity_days: number;
  scope: string;
}

export const tutorStudentsApi = {
  list(
    filters: {
      search: string;
      course: string;
      status: string;
      page: number;
    },
    signal?: AbortSignal,
  ) {
    const params = new URLSearchParams({
      search: filters.search,
      course: filters.course,
      status: filters.status,
      page: String(filters.page),
    });

    return apiRequest<TutorStudentPage>(
      `${base}?${params.toString()}`,
      { includeCookies: true, signal },
    );
  },

  detail(id: string, signal?: AbortSignal) {
    return apiRequest<TutorStudentDetail>(
      `${base}${encodeURIComponent(id)}/`,
      { includeCookies: true, signal },
    );
  },
};
