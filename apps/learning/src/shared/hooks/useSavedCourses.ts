import { useContext } from "react";
import { SavedCoursesContext } from "../context/savedCoursesContext";

export function useSavedCourses() {
  const context = useContext(SavedCoursesContext);
  if (!context) {
    throw new Error("useSavedCourses must be used within SavedCoursesProvider");
  }
  return context;
}
