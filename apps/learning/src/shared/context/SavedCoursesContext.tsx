import { useMemo, useState, type ReactNode } from "react";
import { SavedCoursesContext } from "./savedCoursesContext";

export function SavedCoursesProvider({ children }: { children: ReactNode }) {
  const [savedCourseIds, setSavedCourseIds] = useState<string[]>([]);

  const value = useMemo(
    () => ({
      savedCourseIds,
      toggleSavedCourse: (courseId: string) => {
        setSavedCourseIds((current) =>
          current.includes(courseId)
            ? current.filter((id) => id !== courseId)
            : [...current, courseId],
        );
      },
    }),
    [savedCourseIds],
  );

  return (
    <SavedCoursesContext.Provider value={value}>
      {children}
    </SavedCoursesContext.Provider>
  );
}
