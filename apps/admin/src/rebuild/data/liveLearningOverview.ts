import { request } from "./liveAccount";
import type { WorkflowPage } from "./liveWorkflow";
import type { Student } from "../mocks/people";

export interface LearningOverview {
  learning_profiles: number;
  total_learners: number | null;
  active_courses: number | null;
  total_courses: number | null;
  course_enrollments: number | null;
  internship_applications: number | null;
  learning_paths: {
    path_id: string | number;
    path__name: string;
    count: number;
  }[] | null;
}

export interface LearningStudent {
  id: number;
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  is_active: boolean;
  created_at: string;
  setup_completed: boolean;
  enrollment_count: number | null;
  lesson_progress: number | null;
  learning_paths: string[] | null;
}

export interface CatalogueCourse {
  id: string | number;
  tutor: string | number;
  title: string;
  short_description: string;
  category: string;
  difficulty: string;
  duration_hours: string | number;
  is_free: boolean;
  price: string | number | null;
  status: string;
  updated_at: string;
  enrollment_count: number | null;
}

const base = "/api/v1/admin/learning/";

export const learningOverview = {
  statistics(signal?: AbortSignal) {
    return request<LearningOverview>(
      `${base}overview/`, { signal }
    );
  },

  students(page = 1, signal?: AbortSignal) {
    return request<WorkflowPage<LearningStudent>>(
      `${base}students/?page=${page}&page_size=20`,
      { signal }
    );
  },

  courses(page = 1, signal?: AbortSignal) {
    return request<WorkflowPage<CatalogueCourse>>(
      `${base}courses/?page=${page}&page_size=20`,
      { signal }
    );
  },
};

export function learningStudentRecord(
  row: LearningStudent
): Student {
  return {
    id: String(row.user_id),
    name: [row.first_name, row.last_name]
      .filter(Boolean).join(" ") || row.email,
    email: row.email,
    path: row.learning_paths === null
      ? "Not available"
      : row.learning_paths.join(", ") || "No learning path",
    progress: row.lesson_progress,
    status: row.is_active ? "Active" : "Inactive",
    joined: new Date(row.created_at)
      .toLocaleDateString("en-GB"),
  };
}

export async function collectLearningRows<
  T extends {id: string | number}
>(
  load: (page: number) => Promise<WorkflowPage<T>>
): Promise<T[]> {
  const first = await load(1);

  if (!Number.isSafeInteger(first.count) ||
      first.count < 0 || first.count > 1000) {
    throw new Error("Invalid or oversized directory.");
  }

  const rows = [...first.results];
  const pages = Math.ceil(first.count / 20);

  for (let page = 2; page <= pages; page += 4) {
    const batch = await Promise.all(
      Array.from(
        {length: Math.min(4, pages - page + 1)},
        (_, i) => load(page + i)
      )
    );

    for (const result of batch) {
      if (result.count !== first.count) {
        throw new Error("Records changed. Please retry.");
      }

      rows.push(...result.results);
    }
  }

  if (rows.length !== first.count ||
      new Set(rows.map(r => String(r.id))).size !== rows.length) {
    throw new Error("Incomplete directory. Please retry.");
  }

  return rows;
}
