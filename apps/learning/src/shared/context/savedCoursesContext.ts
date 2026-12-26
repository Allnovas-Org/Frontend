import { createContext } from "react";
import type { CatalogueCourse } from "../api/learningContent";

export interface SavedCoursesContextValue {
  savedCourseIds: string[];
  savedCourses: CatalogueCourse[];
  loading: boolean;
  error: string;
  busy: boolean;
  refreshSavedCourses: () => void;
  toggleSavedCourse: (courseId: string) => void;
}

export const SavedCoursesContext =
  createContext<SavedCoursesContextValue | null>(null);
