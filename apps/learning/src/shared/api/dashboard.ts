import { apiRequest } from "./client";

export interface StudentDashboard {
  enrolled_courses: number;
  completed_courses: number;
  in_progress_courses: number;
  not_started_courses: number;
  total_lessons: number;
  completed_lessons: number;
  progress_percentage: number;
  enrolled_paths: number;
  certificates_issued?: number | null;
  weekly_activity: {
    date: string;
    day: string;
    completed_lessons: number;
  }[];
  recent_courses: {
    course_id: string;
    title: string;
    enrolled_at: string;
  }[];
}

export interface TutorDashboard {
  total_courses: number;
  published_courses: number;
  draft_courses: number;
  courses_under_review: number;
  total_paths: number;
  published_paths: number;
  total_students: number;
  total_enrollments: number;
  completed_enrollments: number;
  pending_path_submissions: number;
  pending_assessments: number;
  completion_rate: number;
  certificates_issued?: number | null;
  certificates_issued_this_month?: number | null;
  course_certificates_issued?: number | null;
  path_certificates_issued?: number | null;
  course_statistics?: {
    id: string;
    student_count: number;
    completion_percentage: number;
    completed_enrollments: number;
  }[];
  recent_courses: {
    id: string;
    title: string;
    status: string;
    price: string;
    lesson_count: number;
    student_count: number;
  }[];
}

export const dashboardApi = {
  student: (signal?: AbortSignal) =>
    apiRequest<StudentDashboard>(
      "/api/v1/learning/student/dashboard/",
      { includeCookies: true, signal }
    ),

  tutor: (signal?: AbortSignal) =>
    apiRequest<TutorDashboard>(
      "/api/v1/learning/tutor/dashboard/",
      { includeCookies: true, signal }
    ),
};
