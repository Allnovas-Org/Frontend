import { useState } from "react";
import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Clock3,
  LockKeyhole,
  MessageCircle,
  Play,
  Star,
  Users,
  X,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { learningCourses } from "../../../shared/data/learningCatalog";
import { useSavedCourses } from "../../../shared/hooks/useSavedCourses";

type CourseTab = "Curriculum" | "Instructor" | "Reviews";

const modules = [
  {
    title: "React Basics",
    lessons: [
      "Introduction to React",
      "Your first React component",
      "Props and component composition",
      "State and event handling",
      "Build a small interactive app",
    ],
  },
  {
    title: "Hooks & Lifestyle",
    lessons: [
      "Thinking in hooks",
      "useEffect and side effects",
      "Custom hooks",
      "Managing application state",
    ],
  },
  {
    title: "React Router & Navigation",
    lessons: [
      "Route layouts and nested routes",
      "Navigation and URL state",
      "Build a multi-page app",
    ],
  },
  {
    title: "Production-ready Projects",
    lessons: [
      "Forms and validation",
      "Performance fundamentals",
      "Ship your application",
    ],
  },
];

export function CoursePage() {
  const [searchParams] = useSearchParams();
  const { savedCourseIds, toggleSavedCourse } = useSavedCourses();
  const [activeTab, setActiveTab] = useState<CourseTab>("Curriculum");
  const [openModule, setOpenModule] = useState(0);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const query = searchParams.get("search")?.trim().toLowerCase() ?? "";
  const course = learningCourses.find((item) => item.id === "react-mastery")!;
  const isSaved = savedCourseIds.includes(course.id);

  if (query) {
    const matches = learningCourses.filter((item) =>
      `${item.title} ${item.category} ${item.skills.join(" ")}`
        .toLowerCase()
        .includes(query),
    );

    return (
      <section className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[#7800B3]">Course library</p>
            <h1 className="mt-1 text-2xl font-bold text-gray-950">Search results</h1>
            <p className="mt-1 text-sm text-gray-500">
              Showing courses matching “{searchParams.get("search")}”
            </p>
          </div>
          <Link
            to="/dashboard/course"
            className="text-sm font-semibold text-[#7800B3] hover:underline"
          >
            View featured course
          </Link>
        </div>
        {matches.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {matches.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
              >
                <img src={item.image} alt="" className="h-44 w-full object-cover" />
                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#7800B3]">
                    {item.category} · {item.level}
                  </p>
                  <h2 className="mt-2 text-lg font-bold text-gray-900">{item.title}</h2>
                  <p className="mt-2 line-clamp-2 text-sm text-gray-500">{item.description}</p>
                  <p className="mt-4 flex items-center justify-between text-sm font-semibold">
                    <span>{item.price}</span>
                    <span className="flex items-center gap-1 text-amber-600">
                      <Star size={14} fill="currentColor" /> {item.rating}
                    </span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
            <h2 className="font-semibold text-gray-900">No courses found</h2>
            <p className="mt-1 text-sm text-gray-500">
              Try a different topic, skill, or course name.
            </p>
          </div>
        )}
      </section>
    );
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0">
        <div className="mb-4 flex flex-wrap gap-2">
          {["AllNova", course.category, "React Development"].map((label) => (
            <span
              key={label}
              className="rounded-md border border-gray-200 bg-white px-2.5 py-1 text-xs text-gray-600"
            >
              {label}
            </span>
          ))}
          <span className="rounded-md bg-orange-50 px-2.5 py-1 text-xs font-medium text-orange-700">
            Learning ✦
          </span>
        </div>

        <h1 className="text-2xl font-bold leading-tight text-gray-950 sm:text-3xl">
          {course.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-600">
          {course.description}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
          <span className="flex items-center gap-1 text-amber-600">
            <Star size={14} fill="currentColor" /> {course.rating} ({course.reviews} reviews)
          </span>
          <span>Updated Dec 2026</span>
          <span>English</span>
        </div>
        <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-gray-800">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-800">
            AA
          </span>
          Created by {course.instructor}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-4">
          {[
            ["20+", "Video hours"],
            ["47", "Lessons"],
            ["12", "Projects"],
            ["Lifetime", "Access"],
          ].map(([value, label]) => (
            <div key={label}>
              <p className="font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 border-b border-gray-200">
          <div className="flex gap-6" role="tablist" aria-label="Course information">
            {(["Curriculum", "Instructor", "Reviews"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={`border-b-2 px-1 pb-3 text-sm font-medium transition ${
                  activeTab === tab
                    ? "border-[#7800B3] text-[#7800B3]"
                    : "border-transparent text-gray-500 hover:text-gray-900"
                }`}
              >
                {tab}
                {tab === "Curriculum" && <span className="ml-1 text-orange-500">✦</span>}
              </button>
            ))}
          </div>
        </div>

        {activeTab === "Curriculum" && (
          <section className="pt-5">
            <h2 className="text-lg font-bold text-gray-900">Course Curriculum</h2>
            <p className="mb-4 mt-1 text-xs text-gray-500">
              47 lessons · 20+ hours · 12 projects
            </p>
            <div className="space-y-2">
              {modules.map((module, index) => (
                <div key={module.title} className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                  <button
                    type="button"
                    aria-expanded={openModule === index}
                    onClick={() => setOpenModule(openModule === index ? -1 : index)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-violet-50/40"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md bg-violet-50 text-xs font-semibold text-violet-800">
                        {index + 1}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-gray-900">{module.title}</span>
                        <span className="text-xs text-gray-500">
                          {module.lessons.length} lessons · 1 hour 45 minutes
                        </span>
                      </span>
                    </span>
                    {openModule === index ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                  </button>
                  {openModule === index && (
                    <ul className="divide-y divide-gray-100 border-t border-gray-100 px-4">
                      {module.lessons.map((lesson, lessonIndex) => (
                        <li key={lesson} className="flex items-center gap-3 py-3 text-sm">
                          {lessonIndex < 2 ? (
                            <Play size={15} className="flex-shrink-0 text-[#7800B3]" />
                          ) : (
                            <LockKeyhole size={15} className="flex-shrink-0 text-gray-400" />
                          )}
                          <span className="min-w-0 flex-1 text-gray-700">{lesson}</span>
                          {lessonIndex === 0 && (
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] text-emerald-700">
                              Preview
                            </span>
                          )}
                          <span className="text-xs text-gray-400">12:30</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === "Instructor" && (
          <section className="mt-5 rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-100 font-bold text-violet-800">AA</div>
              <div>
                <h2 className="font-semibold text-gray-900">{course.instructor}</h2>
                <p className="text-sm text-gray-500">Frontend Developer · Educator</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-gray-600">
              Learn with a practical instructor focused on building confidence through real projects,
              thoughtful feedback, and accessible explanations.
            </p>
          </section>
        )}

        {activeTab === "Reviews" && (
          <section className="mt-5 rounded-2xl border border-gray-200 bg-white p-5">
            <p className="text-2xl font-bold text-gray-900">{course.rating} / 5</p>
            <p className="mt-1 text-sm text-gray-500">
              Based on {course.reviews} learner reviews.
            </p>
            <p className="mt-4 border-t border-gray-100 pt-4 text-sm text-gray-700">
              “Clear lessons and practical projects helped me apply what I learned right away.”
            </p>
          </section>
        )}

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-5">
          <h2 className="font-bold text-gray-900">Earn your verified certificate</h2>
          <p className="mt-1 text-sm text-gray-500">
            Share your achievement on LinkedIn, your resume, and your portfolio.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {["Verified by Allnova", "Portfolio-ready projects", "Mentor support"].map((item) => (
              <span key={item} className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs text-emerald-800">
                <Check size={13} /> {item}
              </span>
            ))}
          </div>
        </section>
      </div>

      <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-4 shadow-sm xl:sticky xl:top-5">
        <div className="relative overflow-hidden rounded-xl bg-violet-950">
          <img src={course.image} alt="" className="h-44 w-full object-cover opacity-80" />
          <button
            type="button"
            onClick={() => setActiveTab("Curriculum")}
            className="absolute inset-0 flex items-center justify-center text-white"
            aria-label="Preview course curriculum"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#7800B3] shadow-lg">
              <Play size={20} fill="currentColor" />
            </span>
          </button>
        </div>
        <p className="mt-4 text-2xl font-bold text-gray-950">{course.price}</p>
        <button
          type="button"
          onClick={() => setCheckoutOpen(true)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#7800B3] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#610895]"
        >
          Enroll in this course <ArrowRight size={16} />
        </button>
        <button
          type="button"
          aria-pressed={isSaved}
          onClick={() => toggleSavedCourse(course.id)}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} />
          {isSaved ? "Saved to bookmarks" : "Save for later"}
        </button>
        <p className="mt-3 text-center text-xs text-gray-500">Flexible payment options available</p>
        <div className="mt-4 space-y-3 border-t border-gray-100 pt-4">
          <h3 className="text-sm font-semibold text-gray-900">What’s included</h3>
          {[
            [Play, "20+ hours of video lessons"],
            [Users, "Hands-on real-world projects"],
            [Clock3, "Lifetime access"],
            [MessageCircle, "Community support"],
            [Check, "Verified certificate"],
          ].map(([Icon, text]) => {
            const ItemIcon = Icon;
            return (
              <p key={text as string} className="flex items-center gap-2 text-xs text-gray-600">
                <ItemIcon size={14} className="text-gray-500" /> {text as string}
              </p>
            );
          })}
        </div>
      </aside>

      {checkoutOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-950/45 p-4" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setCheckoutOpen(false);
        }}>
          <section role="dialog" aria-modal="true" aria-labelledby="enroll-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="enroll-title" className="text-lg font-bold text-gray-900">Ready to start learning?</h2>
                <p className="mt-1 text-sm text-gray-500">Enroll in {course.title}</p>
              </div>
              <button type="button" onClick={() => setCheckoutOpen(false)} aria-label="Close dialog" className="rounded-md p-1 text-gray-500 hover:bg-gray-100">
                <X size={18} />
              </button>
            </div>
            <div className="mt-4 rounded-xl bg-violet-50 p-4">
              <p className="font-semibold text-violet-950">Course access · {course.price}</p>
              <p className="mt-1 text-sm text-violet-800">Payment and enrollment will be available when checkout is connected.</p>
            </div>
            <Link to="/signin" onClick={() => setCheckoutOpen(false)} className="mt-5 block rounded-lg bg-[#7800B3] px-4 py-3 text-center text-sm font-semibold text-white hover:bg-[#610895]">
              Sign in to continue
            </Link>
            <button type="button" onClick={() => setCheckoutOpen(false)} className="mt-3 w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50">
              Not now
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
