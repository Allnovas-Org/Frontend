import { LoadingSkeleton } from '../../shared/components/LoadingSkeleton'
import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuthSession } from "../../shared/hooks/useAuthSession";
import {
  studentPathsApi,
  type PathEnrollmentStatus,
} from "../../shared/api/studentPaths";
import {
  learningContentApi,
  type CataloguePath,
  type CataloguePathDetail,
} from "../../shared/api/learningContent";
import courseBanner from "../../assets/path-1.png";
import { Button } from "../../shared/ui/index.ts";

function formatPrice(path: CataloguePath) {
  return path.is_free
    ? "Free"
    : Number(path.price).toLocaleString("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 2,
      });
}

function CourseCard({ course }: { course: CataloguePath }) {
  const { session } = useAuthSession();
  const accountId = session?.profile.id;
  const isStudent = session?.profile.role === "student";

  const enrollmentKey = JSON.stringify([
    accountId, course.id,
  ]);

  const [enrollment, setEnrollment] = useState<{
    key: string;
    status: PathEnrollmentStatus;
  } | null>(null);

  const [enrollmentError, setEnrollmentError] = useState("");
  const [enrollmentBusy, setEnrollmentBusy] = useState(false);
  const [enrollmentRevision, setEnrollmentRevision] = useState(0);

  const writeLock = useRef(false);
  const currentKey = useRef(enrollmentKey);
  currentKey.current = enrollmentKey;

  const enrollmentStatus =
    enrollment?.key === enrollmentKey
      ? enrollment.status : null;

  const [expanded, setExpanded] = useState(false);
  const [detail, setDetail] = useState<CataloguePathDetail | null>(null);
  const [detailError, setDetailError] = useState("");

  useEffect(() => {
    if (!expanded) return;

    const controller = new AbortController();

    learningContentApi.cataloguePath(course.id, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setDetail(result);
        setDetailError("");
      })
      .catch((failure: unknown) => {
        if (controller.signal.aborted) return;
        setDetailError(failure instanceof Error
          ? failure.message : "Unable to load path details.");
      });

    return () => controller.abort();
  }, [expanded, course.id]);

  useEffect(() => {
    if (!expanded || !isStudent || !accountId) return;

    const controller = new AbortController();

    setEnrollmentError("");

    studentPathsApi.status(course.id, controller.signal)
      .then(status => {
        if (!controller.signal.aborted) {
          setEnrollment({ key: enrollmentKey, status });
        }
      })
      .catch((failure: unknown) => {
        if (!controller.signal.aborted) {
          setEnrollmentError(
            failure instanceof Error
              ? failure.message
              : "Unable to check enrollment."
          );
        }
      });

    return () => controller.abort();
  }, [
    expanded, isStudent, accountId,
    course.id, enrollmentKey, enrollmentRevision,
  ]);

  async function enrollPath() {
    if (!isStudent || !accountId || !course.is_free
        || writeLock.current) return;

    if (!window.confirm(
      `Enroll in ${course.name} and its included free courses?`
    )) return;

    writeLock.current = true;
    setEnrollmentBusy(true);
    setEnrollmentError("");

    try {
      const status = await studentPathsApi.enroll(course.id);

      if (currentKey.current === enrollmentKey) {
        setEnrollment({ key: enrollmentKey, status });
      }
    } catch (failure: unknown) {
      if (currentKey.current === enrollmentKey) {
        setEnrollmentError(
          failure instanceof Error
            ? failure.message
            : "Unable to enroll in this learning path."
        );
      }
    } finally {
      writeLock.current = false;
      setEnrollmentBusy(false);
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-shadow hover:shadow-md">
      <div className="p-3">
        <div className="relative h-38 w-full overflow-hidden rounded-2xl bg-[#1a0b2e]">
          <img
            src={courseBanner}
            alt={`${course.name} banner`}
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute bottom-4 left-4">
            <span className="rounded-md border border-neutral-600 bg-[#2d2d2d] px-4 py-1 text-sm text-white">
              {course.difficulty}
            </span>
          </div>
        </div>
      </div>

      <div className="px-5 pb-6 md:px-6">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h3 className="m-0 text-sm font-bold text-neutral-800">
              Allnova Learning Path
            </h3>
            <p className="m-0 text-[10px] text-neutral-500">
              {course.language}
            </p>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-3">
          <span className="text-[10px] font-bold text-neutral-700">
            {course.course_count} courses
          </span>
          <span className="text-[10px] text-neutral-500">
            {course.duration}
          </span>
        </div>

        <h2 className="mb-2 text-sm font-black uppercase leading-tight tracking-tight text-neutral-900">
          {course.name}
        </h2>
        <p className="mb-5 text-xs leading-relaxed text-neutral-500">
          {course.description}
        </p>

        <div className="mb-6 space-y-2.5">
          <div className="flex items-center gap-3 border-b border-neutral-100 pb-2">
            <div className="h-2 w-2 shrink-0 rounded-full bg-primary" />
            <span className="text-xs font-medium text-neutral-700">
              {course.career_outcome}
            </span>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {[course.difficulty, course.duration, `${course.course_count} courses`].map((tag) => (
            <span
              key={tag}
              className="rounded border border-neutral-300 px-3 py-1 text-[8px] text-neutral-500"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex rounded-xl items-center justify-between gap-3 pt-1 border border-neutral-200 px-4 py-2">
          <p className="m-0 text-sm font-bold leading-none text-neutral-900">
            {formatPrice(course)}
          </p>

          <Button
            variant="ghost"
            aria-expanded={expanded}
            onClick={() => {
              setDetail(null);
              setDetailError("");
              setExpanded((value) => !value);
            }}
            className="flex-col text-[10px] items-start rounded-xl border border-neutral-200 px-2 py-2 text-left"
          >
            <span className=" font-semibold text-neutral-700">
              Learning path
            </span>
            <span className=" font-medium text-neutral-400">
              {expanded ? "Hide details" : "Explore details"}
            </span>
          </Button>
        </div>
        {expanded && (
          <div className="mt-4 space-y-3 border-t border-neutral-200 pt-4">
            {!session ? (
              <Link
                to="/signin"
                className="text-xs font-semibold text-primary"
              >
                Sign in to enroll
              </Link>
            ) : !isStudent ? (
              <p className="text-xs text-neutral-500">
                Learning Path enrollment is available to Students.
              </p>
            ) : enrollmentStatus?.enrolled ? (
              <Link
                to={`/dashboard/career-map?id=${encodeURIComponent(course.id)}`}
                className="text-xs font-semibold text-primary"
              >
                Continue learning path
              </Link>
            ) : enrollmentError ? (
              <div role="alert">
                <p className="text-xs text-neutral-500">
                  {enrollmentError}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEnrollmentError("");
                    setEnrollmentRevision(value => value + 1);
                  }}
                  className="mt-2 text-xs font-semibold text-primary"
                >
                  Try again
                </button>
              </div>
            ) : !enrollmentStatus ? (
              <p role="status" className="text-xs text-neutral-500">
                Checking enrollment...
              </p>
            ) : (
              <Button
                disabled={!course.is_free || enrollmentBusy}
                onClick={enrollPath}
                className="w-full text-xs"
              >
                {enrollmentBusy
                  ? "Enrolling..."
                  : course.is_free
                    ? "Enroll for free"
                    : "Paid enrollment coming soon"}
              </Button>
            )}

            {detailError ? (
              <p role="alert" className="text-xs text-neutral-500">{detailError}</p>
            ) : !detail ? (
              <LoadingSkeleton kind="detail" label="Loading learning path..." />
            ) : (
              detail.stages.map((stage, index) => (
                <div key={stage.id} className="border-b border-neutral-100 pb-3">
                  <p className="text-xs font-bold text-neutral-800">
                    Stage {index + 1} · {stage.title}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">{stage.goal}</p>
                  {stage.courses.map((item) => (
                    <p key={item.id} className="mt-2 text-xs text-neutral-700">{item.title}</p>
                  ))}
                  {stage.skills.length > 0 && (
                    <p className="mt-2 text-xs text-primary">{stage.skills.join(" · ")}</p>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export function CareerSection({ dashboard = false }: { dashboard?: boolean } = {}) {
  const [courses, setCourses] = useState<CataloguePath[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    learningContentApi.cataloguePaths(page, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;

        setCourses(result.results);
        setCount(result.count);
        setPageSize(result.page_size);
        setError("");
        setLoading(false);
      })
      .catch((failure: unknown) => {
        if (controller.signal.aborted) return;

        setError(failure instanceof Error
          ? failure.message
          : "Unable to load learning paths.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [page, revision]);

  const changePage = (next: number) => {
    setLoading(true);
    setError("");
    setPage(next);
  };

  return (
    <section className={dashboard ? "cm-discovery" : "mt-8 md:p-8"}>
      <h2 className="mb-0 text-center font-display text-[clamp(1.7rem,3.5vw,2.5rem)] font-bold text-neutral-900">
        Explore Career Path
      </h2>
      <p className="mx-auto mt-2 max-w-[64ch] text-center text-secondary">
        Choose a track, follow practical milestones, and build work-ready
        confidence through guided projects.
      </p>

      {loading ? (
        <LoadingSkeleton kind="cards" label="Loading learning paths..." />
      ) : error ? (
        <div role="alert" className="mt-8 text-center text-sm text-secondary">
          <p>{error}</p>
          <button type="button" className="mt-2 font-semibold text-primary" onClick={() => {
            setLoading(true);
            setRevision((value) => value + 1);
          }}>Try again</button>
        </div>
      ) : courses.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-neutral-200 bg-white px-6 py-14 text-center">
          <h3 className="text-lg font-bold text-neutral-900">
            New learning paths are on the way
          </h3>
          <p className="mx-auto mt-3 max-w-md text-sm text-neutral-500">
            No published learning paths are available yet.
            Check back as tutors publish new career journeys.
          </p>
          {dashboard && (
            <Link
              to="/dashboard/course"
              className="mt-5 inline-flex rounded-xl bg-[#7800B3] px-5 py-3 text-sm font-semibold text-white"
            >
              Explore available courses
            </Link>
          )}
        </div>
      ) : (
      <div className="mx-auto mt-8 grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
      )}

      {!loading && !error && count > pageSize && (
        <div className="mx-auto mt-6 flex max-w-7xl items-center justify-between text-sm">
          <button type="button" disabled={page <= 1} onClick={() => changePage(page - 1)} className="text-primary disabled:opacity-40">
            Previous
          </button>
          <span className="text-secondary">Page {page} of {Math.ceil(count / pageSize)}</span>
          <button type="button" disabled={page * pageSize >= count} onClick={() => changePage(page + 1)} className="text-primary disabled:opacity-40">
            Next
          </button>
        </div>
      )}
    </section>
  );
}
