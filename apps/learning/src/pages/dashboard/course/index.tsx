import { AllnovaSignatureArrow as ArrowRight } from "../../../../../../shared/ui/AllnovaArrows";
import StudentCourseReview from "./StudentCourseReview";
import { LoadingSkeleton } from '../../../shared/components/LoadingSkeleton'
import { StudentPaidCheckout } from "./StudentPaidCheckout";
import StudentCourseAssessment from "./StudentCourseAssessment";
import { useEffect, useState } from "react";
import { Bookmark, Check, ChevronDown, ChevronUp, Clock3, LockKeyhole, Play, X } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { CatalogueThumbnail } from "../../../shared/components/CatalogueThumbnail";
import {
  learningContentApi,
  type CatalogueCourse,
  type CatalogueCourseDetail,
} from "../../../shared/api/learningContent";
import { useSavedCourses } from "../../../shared/hooks/useSavedCourses";
import { useCourseEnrollment } from "../../../shared/hooks/useCourseEnrollment";
import { studentEnrollmentApi } from "../../../shared/api/studentEnrollment";
import { useAuthSession } from "../../../shared/hooks/useAuthSession";

import { StudentLessonContent } from "./StudentLessonContent";
import { useCourseProgress } from "../../../shared/hooks/useCourseProgress";
import { ProgressBar } from "../../../components/dashboard/shared/ProgressBar";

type CourseTab = "Curriculum" | "Instructor" | "Reviews" | "Assessment";

function formatPrice(course: CatalogueCourse) {
  return course.is_free
    ? "Free"
    : Number(course.price).toLocaleString("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 2,
      });
}

export function CoursePage() {
  const [searchParams] = useSearchParams();
  const { session } = useAuthSession();
  const accountId = session?.profile.id;
  const enrolledOnly = searchParams.get("view") === "enrolled";

  const {
    savedCourseIds,
    toggleSavedCourse,
    loading: bookmarksLoading,
    busy: bookmarkBusy,
    error: bookmarkError,
    refreshSavedCourses,
  } = useSavedCourses();

  const [activeTab, setActiveTab] = useState<CourseTab>("Curriculum");
  const [openModule, setOpenModule] = useState(0);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<{
    requestKey: string;
    lessonId: string;
  } | null>(null);

  const query = searchParams.get("search")?.trim() ?? "";
  const courseId = searchParams.get("id") ?? "";
  const enrollment = useCourseEnrollment(courseId);
  const progress = useCourseProgress(courseId, enrollment.enrolled);
  const category = searchParams.get("category") ?? "";
  const difficulty = searchParams.get("difficulty") ?? "";
  const language = searchParams.get("language") ?? "";

  const rawPage = Number(searchParams.get("page") ?? "1");
  const page = Number.isInteger(rawPage)
    && rawPage >= 1 && rawPage <= 10000 ? rawPage : 1;

  const requestKey = JSON.stringify([
    accountId, enrolledOnly, courseId, query, category, difficulty, language, page,
  ]);

  const [loadedKey, setLoadedKey] = useState("");
  const [matches, setMatches] = useState<CatalogueCourse[]>([]);
  const [course, setCourse] = useState<CatalogueCourseDetail | null>(null);
  const [count, setCount] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        if (courseId) {
          const result = await learningContentApi.catalogueCourse(
            courseId, controller.signal,
          );

          if (controller.signal.aborted) return;

          setCourse(result);
          setActiveTab("Curriculum");
          setOpenModule(0);
          setCheckoutOpen(false);
        } else {
          const result = enrolledOnly
            ? await studentEnrollmentApi.list(page, controller.signal).then(
                response => ({
                  ...response,
                  results: response.results.map(record => record.course),
                }),
              )
            : await learningContentApi.catalogueCourses(
                { search: query, category, difficulty, language, page },
                controller.signal,
              );

          if (controller.signal.aborted) return;

          setMatches(result.results);
          setCount(result.count);
          setPageSize(result.page_size);
          setCourse(null);
        }

        setError("");
        setLoadedKey(requestKey);
      } catch (failure: unknown) {
        if (controller.signal.aborted) return;

        setCourse(null);
        setMatches([]);
        setError(failure instanceof Error
          ? failure.message : "Unable to load courses.");
        setLoadedKey(requestKey);
      }
    };

    void load();

    return () => controller.abort();
  }, [
    courseId, query, category, difficulty,
    language, page, requestKey, revision, enrolledOnly,
  ]);

  const pageLink = (target: number) => {
    const params = new URLSearchParams(searchParams);
    params.delete("id");
    params.set("page", String(target));
    return `/dashboard/course?${params}`;
  };

  if (loadedKey !== requestKey) {
    return <LoadingSkeleton kind="cards" label="Loading courses..." />;
  }

  if (error) {
    return (
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <p role="alert" className="text-sm text-gray-600">{error}</p>
        <button type="button" onClick={() => {
          setLoadedKey("");
          setRevision((value) => value + 1);
        }} className="mt-3 text-sm font-semibold text-[#7800B3]">
          Try again
        </button>
        <Link to="/dashboard/course" className="ml-4 text-sm text-[#7800B3]">
          Browse courses
        </Link>
      </section>
    );
  }

  if (!courseId) {
    return (
      <section className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[#7800B3]">Course library</p>
            <h1 className="mt-1 text-2xl font-bold text-gray-950">{enrolledOnly ? "My courses" : query ? "Search results" : "Explore courses"}</h1>
            <p className="mt-1 text-sm text-gray-500">
              {enrolledOnly
                ? "Courses you have enrolled in."
                : query
                  ? `Showing courses matching “${query}”`
                  : "Discover published Allnova courses."}
            </p>
          </div>
          <Link
            to={enrolledOnly ? "/dashboard/course" : "/dashboard/course?view=enrolled"}
            className="text-sm font-semibold text-[#7800B3] hover:underline"
          >
            {enrolledOnly ? "View all courses" : "My courses"}
          </Link>
        </div>
        {matches.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {matches.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
              >
                <CatalogueThumbnail id={item.id} className="h-44 w-full" />
                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#7800B3]">
                    {item.category} · {item.difficulty}
                  </p>
                  <h2 className="mt-2 text-lg font-bold text-gray-900">
                    <Link to={`/dashboard/course?id=${encodeURIComponent(item.id)}`}>
                      {item.title}
                    </Link>
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm text-gray-500">{item.short_description}</p>
                  <p className="mt-4 flex items-center justify-between text-sm font-semibold">
                    <span>{enrolledOnly ? "Enrolled" : formatPrice(item)}</span>
                    <span className="flex items-center gap-1 text-amber-600">
                      {item.lesson_count} lessons
                    </span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
            <h2 className="font-semibold text-gray-900">{enrolledOnly ? "No enrolled courses yet" : "No courses found"}</h2>
            <p className="mt-1 text-sm text-gray-500">
              {enrolledOnly
                ? "Explore courses and enroll to begin your learning journey."
                : "Try a different topic, skill, or course name."}
            </p>
          </div>
        )}
        {count > pageSize && (
          <div className="mt-6 flex items-center justify-between text-sm">
            {page > 1 ? <Link to={pageLink(page - 1)} className="text-[#7800B3]">Previous</Link> : <span />}
            <span className="text-gray-500">Page {page} of {Math.ceil(count / pageSize)}</span>
            {page * pageSize < count ? <Link to={pageLink(page + 1)} className="text-[#7800B3]">Next</Link> : <span />}
          </div>
        )}
      </section>
    );
  }

  if (!course) return null;

  const isSaved = savedCourseIds.includes(course.id);
  const freeEnrollment = course.is_free && Number(course.price) === 0;

  async function confirmEnrollment() {
    if (!freeEnrollment || enrollment.enrolling) return;
    const result = await enrollment.enroll();
    if (result?.enrolled) {
      setCheckoutOpen(false);
    }
  }
  const modules = course.modules;

  const canOpenLesson = (lesson: {
    kind: string;
    free_preview: boolean;
  }) =>
    ["Text", "Quiz", "Task", "Video", "PDF"].includes(lesson.kind) &&
    (enrollment.enrolled || lesson.free_preview);

  const availableLessons = modules.flatMap(
    module => module.lessons
  ).filter(canOpenLesson);

  const firstAvailableLesson = availableLessons[0];

  const completedLessonIds = new Set(
    progress.record?.completed_lesson_ids ?? []
  );

  const nextLesson = availableLessons.find(
    lesson => lesson.id === progress.record?.next_lesson_id
  );

  const resumeLesson = progress.record
    ? nextLesson ?? (
        progress.record.all_lessons_completed
          ? firstAvailableLesson
          : undefined
      )
    : undefined;

  const activeLesson = selectedLesson?.requestKey === requestKey
    ? availableLessons.find(
        lesson => lesson.id === selectedLesson.lessonId
      )
    : undefined;

  function openLesson(lessonId: string) {
    setActiveTab("Curriculum");
    setSelectedLesson({ requestKey, lessonId });
  }
  const initials = course.tutor_name.split(" ")
    .filter(Boolean).slice(0, 2).map((name) => name[0]).join("").toUpperCase() || "T";

  return (
    <div className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0">
        <div className="mb-4 flex flex-wrap gap-2">
          {["AllNova", course.category, course.difficulty].map((label) => (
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
            Published course
          </span>
          <span>{course.language}</span>
        </div>
        <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-gray-800">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-800">
            {initials}
          </span>
          Created by {course.tutor_name || 'Allnova Tutor'}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-4">
          {[
            [String(course.duration_hours), "Hours"],
            [String(course.lesson_count), "Lessons"],
            [String(course.modules.length), "Modules"],
            [course.difficulty, "Level"],
          ].map(([value, label]) => (
            <div key={label}>
              <p className="font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 border-b border-gray-200">
          <div className="flex gap-6 overflow-x-auto" role="tablist" aria-label="Course information">
            {(["Curriculum", "Instructor", "Reviews", "Assessment"] as const).map((tab) => (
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
              {course.lesson_count} lessons · {course.duration_hours} hours
            </p>
            {activeLesson ? (
              <StudentLessonContent
                key={`${requestKey}:${activeLesson.id}`}
                courseId={course.id}
                lessonId={activeLesson.id}
                onClose={() => setSelectedLesson(null)}
                completed={completedLessonIds.has(activeLesson.id)}
                progressLoading={progress.loading}
                progressSaving={progress.saving}
                progressError={progress.error}
                canComplete={Boolean(progress.record) && enrollment.enrolled}
                nextLessonId={nextLesson?.id}
                onComplete={async () => {
                  await progress.complete(activeLesson.id);
                }}
                onNextLesson={openLesson}
                onRetryProgress={progress.retry}
              />
            ) : (
            <div className="space-y-2">
              {modules.map((module, index) => (
                <div key={module.id} className="overflow-hidden rounded-xl border border-gray-200 bg-white">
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
                          {module.lessons.length} lessons · {module.lessons.reduce((total, lesson) => total + lesson.minutes, 0)} min
                        </span>
                      </span>
                    </span>
                    {openModule === index ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                  </button>
                  {openModule === index && (
                    <ul className="divide-y divide-gray-100 border-t border-gray-100 px-4">
                      {module.lessons.map((lesson) => (
                        <li key={lesson.id} className="flex items-center gap-3 py-3 text-sm">
                          {completedLessonIds.has(lesson.id) ? (
                            <Check
                              size={15}
                              aria-label="Completed lesson"
                              className="flex-shrink-0 text-emerald-700"
                            />
                          ) : canOpenLesson(lesson) ? (
                            <Play size={15} className="flex-shrink-0 text-[#7800B3]" />
                          ) : (
                            <LockKeyhole size={15} className="flex-shrink-0 text-gray-400" />
                          )}
                          {canOpenLesson(lesson) ? (
                            <button
                              type="button"
                              onClick={() => openLesson(lesson.id)}
                              className="min-w-0 flex-1 text-left text-gray-700 hover:text-[#7800B3] focus-visible:underline"
                            >
                              {lesson.title}
                            </button>
                          ) : (
                            <span className="min-w-0 flex-1 text-gray-700">
                              {lesson.title}
                            </span>
                          )}
                          {lesson.free_preview && (
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] text-emerald-700">
                              Preview
                            </span>
                          )}
                          {completedLessonIds.has(lesson.id) && (
                            <span className="text-xs text-emerald-700">
                              Completed
                            </span>
                          )}
                          <span className="text-xs text-gray-400">{lesson.minutes} min</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
            )}
          </section>
        )}


        {activeTab === "Assessment" && (
          enrollment.enrolled ? (
            <>
<StudentCourseAssessment
              key={requestKey}
              courseId={course.id}
            />

</>
          ) : (
            <section className="mt-5 rounded-2xl border border-gray-200 bg-white p-5">
              <h2 className="font-semibold text-gray-900">
                Course assessment
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Enroll in this course to access its assessments.
              </p>
            </section>
          )
        )}

        {activeTab === "Instructor" && (
          <section className="mt-5 rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-100 font-bold text-violet-800">{initials}</div>
              <div>
                <h2 className="font-semibold text-gray-900">{course.tutor_name || 'Allnova Tutor'}</h2>
                <p className="text-sm text-gray-500">Allnova Tutor</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-gray-600">
              This course is published by the Tutor named above.
            </p>
          </section>
        )}

        {activeTab === "Reviews" && (
          enrollment.enrolled ? (
            <StudentCourseReview
              key={requestKey}
              courseId={course.id}
            />
          ) : (
            <section className="mt-5 rounded-2xl border border-gray-200 bg-white p-5">
              <h2 className="font-semibold text-gray-900">
                Course feedback
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Eligible enrolled learners can review this course.
              </p>
            </section>
          )
        )}

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-5">
          <h2 className="font-bold text-gray-900">Course completion</h2>
          <p className="mt-1 text-sm text-gray-500">
            Certificates and completion tracking will be available when the learning service is connected.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {["Published course", course.difficulty, course.language].map((item) => (
              <span key={item} className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs text-emerald-800">
                <Check size={13} /> {item}
              </span>
            ))}
          </div>
        </section>
      </div>

      <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-4 shadow-sm xl:sticky xl:top-5">
        <div className="relative overflow-hidden rounded-xl bg-violet-950">
          <CatalogueThumbnail id={course.id} className="h-44 w-full" priority />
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
        <p className="mt-4 text-2xl font-bold text-gray-950">{formatPrice(course)}</p>
        <button
          type="button"
          disabled={
            enrollment.loading ||
            enrollment.enrolling ||
            !enrollment.record ||
            (enrollment.enrolled && (
              progress.loading ||
              progress.saving ||
              !resumeLesson
            ))
          }
          onClick={() => {
            if (enrollment.enrolled) {
              if (resumeLesson) {
                openLesson(resumeLesson.id);
              }
            } else {
              setCheckoutOpen(true);
            }
          }}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#7800B3] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#610895]"
        >
          {enrollment.loading
            ? "Checking enrollment..."
            : enrollment.enrolling
              ? "Enrolling..."
              : enrollment.enrolled
                ? progress.loading
                  ? "Loading progress..."
                  : progress.record?.all_lessons_completed
                    ? "Review course"
                    : resumeLesson
                      ? progress.record?.completed_lessons
                        ? "Continue learning"
                        : "Start learning"
                      : "Already enrolled"
                : "Enroll in this course"}
          {enrollment.enrolled
            ? resumeLesson
              ? <Play size={16} />
              : <Check size={16} />
            : <ArrowRight size={16} />}
        </button>
        <button
          type="button"
          aria-pressed={isSaved}
          disabled={bookmarksLoading || bookmarkBusy || Boolean(bookmarkError)}
          onClick={() => toggleSavedCourse(course.id)}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} />
          {isSaved ? "Saved to bookmarks" : "Save for later"}
        </button>
        {bookmarkError && (
          <div role="alert" className="mt-3 text-xs text-gray-500">
            {bookmarkError}
            <button type="button" onClick={refreshSavedCourses} disabled={bookmarkBusy || bookmarksLoading} className="ml-2 font-semibold text-[#7800B3]">
              Refresh
            </button>
          </div>
        )}
        {enrollment.enrolled && progress.record && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-gray-700">
                Course progress
              </span>
              <span className="font-semibold text-[#7800B3]">
                {progress.record.progress_percentage}%
              </span>
            </div>

            <ProgressBar
              value={progress.record.progress_percentage}
            />

            <p className="text-xs text-gray-500">
              {progress.record.completed_lessons} of{" "}
              {progress.record.total_lessons} lessons completed
            </p>

            {progress.record.all_lessons_completed && (
              <p role="status" className="text-sm font-medium text-emerald-700">
                All lessons completed
              </p>
            )}
          </div>
        )}

        {enrollment.enrolled && progress.error && (
          <div role="alert" className="mt-3 text-xs text-gray-500">
            {progress.error}
            <button
              type="button"
              disabled={progress.loading || progress.saving}
              onClick={progress.retry}
              className="ml-2 font-semibold text-[#7800B3]"
            >
              Refresh progress
            </button>
          </div>
        )}

        <p role="status" className="mt-3 text-center text-xs text-gray-500">
          {enrollment.enrolled
            ? progress.record?.all_lessons_completed
              ? "You have completed all lessons in this course."
              : progress.record && !nextLesson
                ? "No additional lessons are available yet."
                : "Your learning progress is saved automatically."
            : freeEnrollment
              ? "Enroll for free. No payment required."
              : "Test payment checkout is available for validation."}
        </p>
        {enrollment.error && (
          <div role="alert" className="mt-3 text-xs text-gray-500">
            {enrollment.error}
            <button
              type="button"
              disabled={enrollment.loading || enrollment.enrolling}
              onClick={enrollment.retry}
              className="ml-2 font-semibold text-[#7800B3]"
            >
              Retry
            </button>
          </div>
        )}
        <div className="mt-4 space-y-3 border-t border-gray-100 pt-4">
          <h3 className="text-sm font-semibold text-gray-900">What’s included</h3>
          {[
            [Play, `${course.lesson_count} lessons`],
            [Clock3, `${course.duration_hours} hours`],
            [Check, course.difficulty],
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
          if (event.target === event.currentTarget && !enrollment.enrolling) setCheckoutOpen(false);
        }}>
          <section role="dialog" aria-modal="true" aria-labelledby="enroll-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="enroll-title" className="text-lg font-bold text-gray-900">Ready to start learning?</h2>
                <p className="mt-1 text-sm text-gray-500">Enroll in {course.title}</p>
              </div>
              <button type="button" disabled={enrollment.enrolling} onClick={() => setCheckoutOpen(false)} aria-label="Close dialog" className="rounded-md p-1 text-gray-500 hover:bg-gray-100">
                <X size={18} />
              </button>
            </div>
            <div className="mt-4 rounded-xl bg-violet-50 p-4">
              <p className="font-semibold text-violet-950">Course access · {formatPrice(course)}</p>
              <p className="mt-1 text-sm text-violet-800">
                {enrollment.enrolled
                  ? "Your enrollment has been confirmed."
                  : freeEnrollment
                    ? "Confirm your free enrollment. No payment is required."
                    : "Test payment checkout is available for validation."}
              </p>
            </div>
            {enrollment.error && (
              <p role="alert" className="mt-3 text-sm text-gray-600">
                {enrollment.error}
              </p>
            )}
            {!freeEnrollment && !enrollment.enrolled ? (
              <StudentPaidCheckout
                key={`${accountId}:${course.id}`}
                courseId={course.id}
                allowInstallments={course.allow_installments === true}
              />
            ) : (
            <button
              type="button"
              disabled={enrollment.enrolling || enrollment.loading || (freeEnrollment && !enrollment.record)}
              onClick={() => {
                if (freeEnrollment && !enrollment.enrolled) {
                  void confirmEnrollment();
                } else {
                  setCheckoutOpen(false);
                }
              }}
              className="mt-5 block w-full rounded-lg bg-[#7800B3] px-4 py-3 text-center text-sm font-semibold text-white hover:bg-[#610895]"
            >
              {enrollment.enrolling
                ? "Enrolling..."
                : enrollment.enrolled
                  ? "Done"
                  : freeEnrollment
                    ? "Confirm free enrollment"
                    : "Continue browsing"}
            </button>
            )}
            <button type="button" disabled={enrollment.enrolling} onClick={() => setCheckoutOpen(false)} className="mt-3 w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50">
              Not now
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
