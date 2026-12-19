import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { SavedCoursesContext } from "./savedCoursesContext";
import {
  learningContentApi,
  type CatalogueCourse,
} from "../api/learningContent";

async function loadBookmarks(signal?: AbortSignal) {
  const courses: CatalogueCourse[] = [];

  for (let page = 1; page <= 100; page += 1) {
    const result = await learningContentApi.bookmarks(page, signal);

    courses.push(...result.results);

    if (courses.length >= result.count) {
      return courses;
    }

    if (!result.results.length) {
      throw new Error("Unable to retrieve the complete saved course list.");
    }
  }

  throw new Error("Saved course pagination limit reached.");
}

export function SavedCoursesProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [savedCourses, setSavedCourses] = useState<CatalogueCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  const writeLock = useRef(false);
  const mounted = useRef(false);
  const generation = useRef(0);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      generation.current += 1;
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const operation = ++generation.current;

    loadBookmarks(controller.signal)
      .then((courses) => {
        if (controller.signal.aborted || operation !== generation.current) return;

        setSavedCourses(courses);
        setError("");
        setLoading(false);
      })
      .catch((failure: unknown) => {
        if (controller.signal.aborted || operation !== generation.current) return;

        setError(
          failure instanceof Error
            ? failure.message
            : "Unable to load saved courses.",
        );

        setLoading(false);
      });

    return () => controller.abort();
  }, [revision]);

  const refreshSavedCourses = () => {
    if (writeLock.current) return;

    setLoading(true);
    setError("");
    setRevision((value) => value + 1);
  };

  const toggleSavedCourse = async (courseId: string) => {
    if (writeLock.current || loading) return;

    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(courseId)) {
      setError("Only published Allnova courses can be bookmarked.");
      return;
    }

    writeLock.current = true;
    setBusy(true);
    setError("");

    const operation = ++generation.current;

    try {
      const current = await learningContentApi.bookmarkStatus(courseId);

      if (!mounted.current || operation !== generation.current) return;

      if (current.bookmarked) {
        await learningContentApi.removeBookmark(courseId);
      } else {
        await learningContentApi.addBookmark(courseId);
      }

      const updated = await loadBookmarks();

      if (!mounted.current || operation !== generation.current) return;

      setSavedCourses(updated);
    } catch (failure: unknown) {
      if (!mounted.current || operation !== generation.current) return;

      setError(
        (failure instanceof Error
          ? failure.message
          : "Unable to update bookmark.")
        + " Refresh your saved courses before retrying.",
      );
    } finally {
      writeLock.current = false;

      if (mounted.current && operation === generation.current) {
        setBusy(false);
      }
    }
  };

  return (
    <SavedCoursesContext.Provider
      value={{
        savedCourses,
        savedCourseIds: savedCourses.map((course) => course.id),
        loading,
        error,
        busy,
        refreshSavedCourses,
        toggleSavedCourse: (id) => void toggleSavedCourse(id),
      }}
    >
      {children}
    </SavedCoursesContext.Provider>
  );
}
