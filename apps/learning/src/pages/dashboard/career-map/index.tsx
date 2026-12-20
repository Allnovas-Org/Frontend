import { PathRequirementSubmission } from "./PathRequirementSubmission";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  FileText,
  Flag,
  LockKeyhole,
  Play,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuthSession } from "../../../shared/hooks/useAuthSession";
import {
  studentPathsApi,
  type PathProgress,
} from "../../../shared/api/studentPaths";
import type {
  CataloguePath,
} from "../../../shared/api/learningContent";

export function CareerMapPage() {
  const { session } = useAuthSession();

  const accountId = session?.profile.id;

  return (
    <CareerMapContent key={accountId ?? "anonymous"} />
  );
}

function CareerMapContent() {
  const [params, setParams] = useSearchParams();

  const pathId = params.get("id") ?? "";

  const [paths, setPaths] = useState<CataloguePath[]>([]);
  const [progress, setProgress] = useState<PathProgress | null>(null);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [openStage, setOpenStage] = useState(0);
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setLoadedId(null);
    setError("");
    setProgress(null);
    setOpenStage(0);

    async function load() {
      try {
        if (pathId) {
          const result = await studentPathsApi.progress(
            pathId, controller.signal,
          );

          if (controller.signal.aborted) return;

          setProgress(result);
        } else {
          const result = await studentPathsApi.list(
            page, controller.signal,
          );

          if (controller.signal.aborted) return;

          setPaths(result.results);
          setCount(result.count);
        }

        setLoadedId(pathId);
      } catch (failure: unknown) {
        if (controller.signal.aborted) return;

        setError(
          failure instanceof Error
            ? failure.message
            : "Unable to load your learning paths."
        );

        setLoadedId(pathId);
      }
    }

    void load();

    return () => controller.abort();
  }, [pathId, revision, page]);

  if (loadedId !== pathId) {
    return (
      <p role="status" className="p-4 text-sm text-gray-500">
        Loading your learning paths...
      </p>
    );
  }

  if (error) {
    return (
      <section className="rounded-xl border border-gray-200 bg-white p-4">
        <p role="alert" className="text-sm text-gray-600">
          {error}
        </p>
        <button
          type="button"
          onClick={() => setRevision(value => value + 1)}
          className="mt-3 text-xs font-semibold text-[#7800B3]"
        >
          Try again
        </button>
        <Link
          to="/dashboard/career-map"
          className="ml-4 text-xs font-semibold text-[#7800B3]"
        >
          My learning paths
        </Link>
      </section>
    );
  }

  if (!pathId || !progress) {
    return (
      <div className="mx-auto max-w-[1500px]">
        <h1 className="text-xl font-bold text-gray-950 sm:text-2xl">
          My Learning Paths
        </h1>

        <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {paths.map(path => (
            <section
              key={path.id}
              className="rounded-xl border border-gray-200 bg-white p-4"
            >
              <h2 className="text-sm font-semibold text-gray-900">
                {path.name}
              </h2>
              <p className="mt-2 text-xs leading-5 text-gray-500">
                {path.description}
              </p>
              <p className="mt-3 text-xs text-gray-600">
                {path.course_count} courses · {path.duration}
              </p>
              <button
                type="button"
                onClick={() => setParams({ id: path.id })}
                className="mt-3 rounded-md bg-[#7800B3] px-3 py-2 text-xs font-semibold text-white"
              >
                Continue learning path
              </button>
            </section>
          ))}
        </div>

        {paths.length === 0 && (
          <section className="mt-5 rounded-xl border border-gray-200 bg-white p-4">
            <p className="text-sm text-gray-500">
              You have not enrolled in a learning path yet.
            </p>
            <Link
              to="/courses"
              className="mt-3 inline-flex text-xs font-semibold text-[#7800B3]"
            >
              Explore learning paths
            </Link>
          </section>
        )}

        {count > 25 && (
          <div className="mt-5 flex justify-between text-sm">
            <button
              disabled={page <= 1}
              onClick={() => setPage(value => value - 1)}
              className="text-[#7800B3] disabled:opacity-40"
            >
              Previous
            </button>
            <span>Page {page} of {Math.ceil(count / 25)}</span>
            <button
              disabled={page * 25 >= count}
              onClick={() => setPage(value => value + 1)}
              className="text-[#7800B3] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    );
  }

  const stage = progress.stages[openStage];

  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="grid items-start gap-5 xl:grid-cols-[270px_minmax(0,1fr)_250px]">
        <aside className="space-y-4">
          <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <h1 className="border-b border-gray-100 px-4 py-3 text-xs font-bold uppercase tracking-wide text-gray-800">
              Learning stages
            </h1>

            <div className="divide-y divide-gray-100">
              {progress.stages.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-expanded={openStage === index}
                  onClick={() =>
                    setOpenStage(current =>
                      current === index ? -1 : index
                    )
                  }
                  className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left hover:bg-violet-50/50"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-violet-100 text-[11px] font-semibold text-violet-800">
                      {index + 1}
                    </span>
                    <span className="truncate text-sm font-medium text-gray-800">
                      {item.title}
                    </span>
                  </span>
                  {item.completed ? (
                    <CheckCircle2 size={15} className="text-emerald-600" />
                  ) : !item.unlocked ? (
                    <LockKeyhole size={15} className="text-gray-400" />
                  ) : (
                    <ChevronDown
                    size={15}
                    className={
                      openStage === index
                        ? "rotate-180 transition"
                        : "transition"
                    }
                  />
                  )}
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-4">
            <h2 className="text-sm font-semibold text-gray-800">
              Path progress
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {progress.path_name}
            </p>

            <div className="mt-3 flex justify-between text-xs text-gray-600">
              <span>
                {progress.completed_courses}/{progress.total_courses} courses completed
              </span>
              <span>{progress.progress_percentage}%</span>
            </div>

            <div
              role="progressbar"
              aria-label="Learning path progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress.progress_percentage}
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100"
            >
              <div
                className="h-full rounded-full bg-[#7800B3]"
                style={{ width: `${progress.progress_percentage}%` }}
              />
            </div>

            <Link
              to="/dashboard/course?view=enrolled"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#7800B3]"
            >
              My courses <ChevronRight size={14} />
            </Link>
          </section>
        </aside>

        <main className="min-w-0">
          <div className="mb-3">
            <h1 className="text-xl font-bold text-gray-950 sm:text-2xl">
              {progress.path_name}
            </h1>
            <p className="mt-1 text-xs text-gray-500">
              {progress.completed_stages}/{progress.total_stages} stages completed
            </p>
          </div>

          {stage && (
            <section className="rounded-xl border border-gray-200 bg-white p-4">
              <span className="rounded bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-800">
                Stage {openStage + 1}
              </span>

              <h2 className="mt-3 text-sm font-semibold text-gray-800">
                {stage.title}
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                {stage.goal}
              </p>

              {!stage.unlocked && (
                <p className="mt-3 text-xs text-gray-500">
                  Complete the previous stage requirements to unlock this stage.
                </p>
              )}

              <div className="mt-4 space-y-3">
                {stage.courses.map(course => (
                  <div
                    key={course.id}
                    className="rounded-xl border border-gray-200 p-4"
                  >
                    <div className="flex items-center gap-2">
                      {course.completed ? (
                        <CheckCircle2 size={16} className="text-emerald-600" />
                      ) : (
                        <Circle size={16} className="text-gray-400" />
                      )}

                      <h3 className="text-sm font-semibold text-gray-800">
                        {course.title}
                      </h3>
                    </div>

                    <p className="mt-2 text-xs text-gray-500">
                      Lesson progress: {course.progress_percentage}%
                    </p>

                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-[#7800B3]"
                        style={{ width: `${course.progress_percentage}%` }}
                      />
                    </div>

                    {course.best_score !== null && (
                      <p className="mt-2 text-xs text-gray-600">
                        Best assessment score: {course.best_score}%
                      </p>
                    )}

                    {stage.unlocked && course.enrolled && (
                      <Link
                        to={`/dashboard/course?id=${encodeURIComponent(course.id)}`}
                        className="mt-3 inline-flex items-center gap-2 rounded-md bg-[#7800B3] px-3 py-2 text-xs font-semibold text-white"
                      >
                        <Play size={13} />
                        {course.completed ? "Review course" : "Continue course"}
                      </Link>
                    )}
                  </div>
                ))}
              </div>

              {stage.skills.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {stage.skills.map(skill => (
                    <span
                      key={skill}
                      className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </section>
          )}

          {stage && stage.milestones.length > 0 && (
            <section className="mt-4 rounded-xl border border-violet-200 bg-violet-50/60 p-4">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-[#7800B3]">
                <Flag size={16} /> Stage milestones
              </h2>

              {stage.milestones.map((milestone, index) => (
                milestone.key ? (
                  <PathRequirementSubmission
                    key={milestone.key}
                    pathId={progress.path_id}
                    requirement={milestone}
                    onSubmitted={() => setRevision(value => value + 1)}
                  />
                ) : (
                  <p key={index} className="mt-2 text-xs text-gray-600">
                    {milestone.title} — {milestone.status}
                  </p>
                )
              ))}
            </section>
          )}
        </main>

        <aside className="space-y-4">
          <section className="rounded-xl border border-gray-200 bg-white p-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-800">
              <FileText size={16} className="text-[#7800B3]" />
              Completion requirements
            </h2>

            <div className="mt-3 space-y-2 text-xs text-gray-600">
              {progress.requirements.require_courses && (
                <p>Complete required courses</p>
              )}
              {progress.requirements.require_assessments && (
                <p>Pass required assessments</p>
              )}
              {progress.requirements.require_minimum_score && (
                <p>Minimum score: {progress.requirements.minimum_score}%</p>
              )}
              {progress.requirements.require_final_project && (
                <p>Final project required</p>
              )}
              <p>
                Status: {progress.completed ? "Completed" : "In progress"}
              </p>
            </div>
          </section>

          {progress.requirements.require_final_project && (
            <section className="rounded-xl border border-gray-200 bg-white p-4">
              <h2 className="text-sm font-semibold text-gray-800">
                Final project
              </h2>
              {progress.final_project ? (
                <PathRequirementSubmission
                  key={progress.final_project.key}
                  pathId={progress.path_id}
                  requirement={progress.final_project}
                  onSubmitted={() => setRevision(value => value + 1)}
                />
              ) : (
                <p className="mt-2 text-xs text-gray-500">
                  Project submission is currently unavailable.
                </p>
              )}
            </section>
          )}

          <button
            type="button"
            onClick={() => setRevision(value => value + 1)}
            className="text-xs font-semibold text-[#7800B3]"
          >
            Refresh progress
          </button>

          <Link
            to="/dashboard/career-map"
            className="flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-[#7800B3]"
          >
            <ArrowLeft size={15} /> My learning paths
          </Link>
        </aside>
      </div>
    </div>
  );
}
