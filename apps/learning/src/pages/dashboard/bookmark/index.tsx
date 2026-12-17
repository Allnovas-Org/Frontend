import { Bookmark, Clock3, Star, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { learningCourses } from "../../../shared/data/learningCatalog";
import { useSavedCourses } from "../../../shared/hooks/useSavedCourses";

export function BookmarkPage() {
  const { savedCourseIds, toggleSavedCourse } = useSavedCourses();
  const savedCourses = learningCourses.filter((course) =>
    savedCourseIds.includes(course.id),
  );

  return (
    <section className="mx-auto max-w-6xl">
      <header className="mb-6">
        <p className="text-sm font-medium text-[#7800B3]">Your library</p>
        <h1 className="mt-1 text-2xl font-bold text-gray-950">Saved courses</h1>
        <p className="mt-1 text-sm text-gray-500">Pick up the learning paths you want to explore next.</p>
      </header>
      {savedCourses.length === 0 ? (
        <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white px-6 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-violet-50 text-[#7800B3]">
            <Bookmark size={25} fill="currentColor" />
          </span>
          <h2 className="mt-5 text-lg font-semibold text-gray-800">Keep the courses you love close</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">
            Save any course with the bookmark button and it will be waiting here when you’re ready to learn.
          </p>
          <Link to="/dashboard/course" className="mt-5 rounded-lg bg-[#7800B3] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#610895]">
            Browse courses
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {savedCourses.map((course) => (
            <article key={course.id} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <img src={course.image} alt="" className="h-44 w-full object-cover" />
              <div className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#7800B3]">{course.category} · {course.level}</p>
                <h2 className="mt-2 text-lg font-bold leading-snug text-gray-900">{course.title}</h2>
                <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                  <span className="flex items-center gap-1"><Star size={14} className="text-amber-500" fill="currentColor" /> {course.rating} ({course.reviews})</span>
                  <span className="flex items-center gap-1"><Clock3 size={14} /> {course.duration}</span>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                  <span className="font-bold text-gray-900">{course.price}</span>
                  <button type="button" onClick={() => toggleSavedCourse(course.id)} className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-gray-500 hover:bg-rose-50 hover:text-rose-700">
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
