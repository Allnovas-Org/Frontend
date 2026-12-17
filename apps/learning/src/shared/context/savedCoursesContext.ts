import { createContext } from "react";

export interface SavedCoursesContextValue {
  savedCourseIds: string[];
  toggleSavedCourse: (courseId: string) => void;
}

export const SavedCoursesContext = createContext<SavedCoursesContextValue | null>(null);
