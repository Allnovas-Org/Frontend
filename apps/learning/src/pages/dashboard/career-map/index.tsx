import { AllnovaSignatureArrow as ArrowRight } from "../../../../../../shared/ui/AllnovaArrows";
import { CareerSection } from "../../../components/sections/CareerSection";
import { LoadingSkeleton } from '../../../shared/components/LoadingSkeleton'
import "./career-premium.css";
import { BookOpen, Clock3, Compass, GraduationCap, Map, Sparkles, Target } from "lucide-react";
import { PathRequirementSubmission } from "./PathRequirementSubmission";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, ChevronDown, ChevronRight, Circle, FileText, Flag, LockKeyhole, Play } from "lucide-react";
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
  const exploring = !pathId && params.get("view") === "explore";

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

  if (exploring) {
    return (
      <div className="cm-workspace mx-auto max-w-[1600px] space-y-6">
        <Link
          to="/dashboard/career-map"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#7800B3]"
        >
          <ArrowLeft size={17} /> Back to Career Map
        </Link>

        <section className="cm-hero p-6 text-white sm:p-9">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs">
            <Compass size={14} /> Discover your future
          </span>
          <h1 className="mt-5 text-3xl font-bold sm:text-4xl">
            Find your next career path.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-violet-200">
            Explore structured learning journeys, develop practical
            skills and work toward your career goals.
          </p>
        </section>

        <CareerSection dashboard />
      </div>
    );
  }

  if (loadedId !== pathId) {
    return (
      <LoadingSkeleton kind="cards" label="Loading your learning paths..." />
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
      <div className="cm-workspace mx-auto max-w-[1600px] space-y-6">

        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-violet-700">
              Your learning workspace
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              Career Map
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Build your skills, achieve milestones and move toward your next career.
            </p>
          </div>
          <Link to="/dashboard/career-map?view=explore"
            className="inline-flex items-center gap-2 rounded-xl bg-[#7800B3] px-5 py-3 text-sm font-semibold text-white hover:opacity-90">
            <Compass size={17}/> Explore learning paths
          </Link>
        </header>

        <section className="cm-hero flex items-center justify-between gap-6 p-6 text-white sm:p-9">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-violet-100">
              <Sparkles size={14}/> Your future starts here
            </span>
            <h2 className="mt-5 text-3xl font-bold leading-tight sm:text-4xl">
              Small steps today.<br/>
              Bigger opportunities tomorrow.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-violet-200">
              Follow structured learning paths, develop practical skills and work toward meaningful career outcomes.
            </p>
            <Link
              to="/dashboard/career-map?view=explore"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-violet-950 hover:bg-violet-100">
              Discover your next path <ArrowRight size={16}/>
            </Link>
          </div>

          <svg aria-hidden="true"
            className="cm-roadmap hidden w-[280px] shrink-0 lg:block"
            viewBox="0 0 280 220" fill="none">
            <path d="M40 180 C110 180 55 115 140 115 S170 40 240 40"
              stroke="#c084fc" strokeWidth="3" strokeDasharray="7 8"/>
            {[[40,180],[140,115],[240,40]].map(([x,y],index) => (
              <g key={index}>
                <circle cx={x} cy={y} r="32"
                  fill="white" fillOpacity=".07"
                  stroke="#d8b4fe" strokeOpacity=".4"/>
                <rect x={x-21} y={y-21} width="42" height="42" rx="13"
                  fill={index === 2 ? "#e9d5ff" : "#7834a8"}
                  stroke="#e9d5ff"/>
                <text x={x} y={y+5} textAnchor="middle"
                  fill={index === 2 ? "#7800b3" : "white"}
                  fontSize="15" fontWeight="bold">{index+1}</text>
              </g>
            ))}
            <text x="40" y="219" textAnchor="middle" fill="#e9d5ff" fontSize="11">LEARN</text>
            <text x="140" y="160" textAnchor="middle" fill="#e9d5ff" fontSize="11">PRACTICE</text>
            <text x="240" y="85" textAnchor="middle" fill="#e9d5ff" fontSize="11">ACHIEVE</text>
          </svg>
        </section>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="cm-card rounded-2xl border border-slate-200 bg-white p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <Map size={21}/>
            </span>
            <p className="mt-4 text-3xl font-bold text-slate-950">{count}</p>
            <p className="mt-1 text-sm text-slate-500">Enrolled learning paths</p>
          </div>
          <div className="cm-card rounded-2xl border border-slate-200 bg-white p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <BookOpen size={21}/>
            </span>
            <h3 className="mt-4 font-bold text-slate-900">Your courses</h3>
            <p className="mt-1 text-xs text-slate-500">Continue building your skills.</p>
            <Link to="/dashboard/course?view=enrolled"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#7800B3]">
              My courses <ArrowRight size={13}/>
            </Link>
          </div>
          <div className="cm-card rounded-2xl border border-slate-200 bg-white p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Target size={21}/>
            </span>
            <h3 className="mt-4 font-bold text-slate-900">Career goals</h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Choose a learning path that aligns with the skills you want to develop.
            </p>
          </div>
        </div>

        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-950">
                My learning journeys
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your enrolled paths and career roadmaps.
              </p>
            </div>
            <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-800">
              {count} {count === 1 ? "path" : "paths"}
            </span>
          </div>

          {paths.length > 0 ? (
            <div className="grid items-start gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {paths.map(path => (
                <article key={path.id}
                  className="cm-card overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  <div className="relative flex h-28 items-center justify-between overflow-hidden bg-gradient-to-br from-[#310d4d] to-[#8618bb] p-5 text-white">
                    <div>
                      <p className="text-xs text-violet-200">YOUR CAREER JOURNEY</p>
                      <p className="mt-2 text-sm font-semibold">Learning path</p>
                    </div>
                    <GraduationCap size={55} strokeWidth={1.2} className="text-violet-200"/>
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-slate-900">{path.name}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                      {path.description}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600">
                      <span className="flex items-center gap-2">
                        <BookOpen size={15} className="text-violet-600"/>
                        {path.course_count} courses
                      </span>
                      <span className="flex items-center gap-2">
                        <Clock3 size={15} className="text-violet-600"/>
                        {path.duration}
                      </span>
                    </div>
                    <button type="button"
                      onClick={() => setParams({ id: path.id })}
                      className="mt-5 flex w-full items-center justify-between rounded-xl bg-[#7800B3] px-4 py-3 text-sm font-semibold text-white hover:opacity-90">
                      Open career roadmap <ArrowRight size={17}/>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-violet-100 bg-white p-8 text-center sm:p-12">
              <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-[28px] bg-gradient-to-br from-violet-100 to-fuchsia-100">
                <Map size={43} strokeWidth={1.5} className="text-violet-700"/>
                <span className="absolute -bottom-2 -right-2 rounded-xl bg-[#7800B3] p-2.5 text-white shadow-lg">
                  <Flag size={20}/>
                </span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900">
                Every career begins somewhere.
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
                You haven't enrolled in a learning path yet. Discover a path that matches your ambitions and start building your future.
              </p>
              <Link to="/dashboard/career-map?view=explore"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#7800B3] px-5 py-3 text-sm font-semibold text-white hover:opacity-90">
                Find my learning path <ArrowRight size={17}/>
              </Link>
            </div>
          )}

          {count > 25 && (
            <div className="mt-5 flex items-center justify-between rounded-xl border bg-white p-4 text-sm">
              <button type="button" disabled={page <= 1}
                onClick={() => setPage(value => value - 1)}
                className="font-semibold text-[#7800B3] disabled:opacity-40">
                Previous
              </button>
              <span className="text-slate-500">
                Page {page} of {Math.ceil(count / 25)}
              </span>
              <button type="button" disabled={page * 25 >= count}
                onClick={() => setPage(value => value + 1)}
                className="font-semibold text-[#7800B3] disabled:opacity-40">
                Next
              </button>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            How your career journey works
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              { icon: Compass, title: "Choose your direction", text: "Find a structured learning path that matches your interests." },
              { icon: BookOpen, title: "Learn and practice", text: "Complete courses, assessments and practical milestones." },
              { icon: Flag, title: "Reach your milestones", text: "Meet the completion requirements and track your achievements." },
            ].map((item,index) => (
              <div key={item.title} className="rounded-xl bg-slate-50 p-5">
                <div className="flex items-center justify-between">
                  <item.icon size={23} className="text-violet-700"/>
                  <span className="text-xl font-bold text-violet-300">0{index+1}</span>
                </div>
                <h3 className="mt-4 font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-xs leading-6 text-slate-500">{item.text}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const stage = progress.stages[openStage];

  return (
    <div className="cm-workspace mx-auto max-w-[1600px] space-y-6">
      <Link to="/dashboard/career-map"
        className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700">
        <ArrowLeft size={16}/> My learning journeys
      </Link>

      <section className="cm-hero flex flex-wrap items-center justify-between gap-6 p-7 text-white sm:p-9">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-200">
            Your career roadmap
          </p>
          <h1 className="mt-3 text-3xl font-bold">{progress.path_name}</h1>
          <p className="mt-3 text-sm text-violet-200">
            {progress.completed_stages} of {progress.total_stages} stages completed
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <span className="rounded-xl bg-white/10 px-4 py-2 text-xs">
              {progress.completed_courses}/{progress.total_courses} courses
            </span>
            <span className="rounded-xl bg-white/10 px-4 py-2 text-xs">
              {progress.completed ? "Completed" : "In progress"}
            </span>
          </div>
        </div>
        <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
          <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full -rotate-90">
            <circle cx="60" cy="60" r="50" fill="none" stroke="white" strokeOpacity=".15" strokeWidth="9"/>
            <circle cx="60" cy="60" r="50" fill="none" stroke="#e9d5ff"
              strokeWidth="9" strokeLinecap="round" strokeDasharray="314.16"
              strokeDashoffset={314.16 * (1 - Math.min(100, Math.max(0, progress.progress_percentage)) / 100)}/>
          </svg>
          <div className="text-center">
            <p className="text-2xl font-bold">{progress.progress_percentage}%</p>
            <p className="text-[10px] text-violet-200">Complete</p>
          </div>
        </div>
      </section>
      <div className="grid items-start gap-5 xl:grid-cols-[270px_minmax(0,1fr)_250px]">
        <aside className="space-y-4">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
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
                  className="cm-stage flex w-full items-center justify-between gap-2 border-l-2 border-transparent px-4 py-4 text-left hover:bg-violet-50"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-violet-100 text-[11px] font-semibold text-violet-800">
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

          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4">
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
              className="mt-2 h-2.5 overflow-hidden rounded-full bg-gray-100"
            >
              <div
                className="cm-progress h-full rounded-full"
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
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4">
              <span className="rounded bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-800">
                Stage {openStage + 1}
              </span>

              <h2 className="mt-3 text-xl font-bold text-slate-900">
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
                    className="cm-card rounded-2xl border border-slate-200 bg-slate-50/50 p-5"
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

                    <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="cm-progress h-full rounded-full"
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
                        className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#7800B3] px-4 py-3 text-xs font-semibold text-white"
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
            <section className="mt-5 rounded-2xl border border-violet-200 bg-violet-50/60 p-5">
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
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4">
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
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4">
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
