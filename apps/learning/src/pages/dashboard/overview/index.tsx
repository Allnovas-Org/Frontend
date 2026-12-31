import { AllnovaSignatureArrow as ArrowRight } from "../../../../../../shared/ui/AllnovaArrows";
import { LoadingSkeleton } from '../../../shared/components/LoadingSkeleton'
import { BookOpen, GraduationCap, Trophy, Target, Flame, Sparkles, CheckCircle2, Clock, Activity, Compass } from "lucide-react";

import { Award as AchievementAward } from "lucide-react";
import { certificatesApi } from "../../../shared/api/certificates";
import type { Badge as EarnedBadge } from "../../../shared/types/dashboard";
import { StudentCertificates } from "../../../components/dashboard/certificates/StudentCertificates";
import { Link } from "react-router-dom";
import { useAuthSession } from "../../../shared/hooks/useAuthSession";
import { useEffect, useState } from "react";
import {
  dashboardApi,
  type StudentDashboard,
} from "../../../shared/api/dashboard";
import { useStudentProfile } from "../../../shared/context/studentProfileContext";






export function DashboardOverviewPage() {
  const { session } = useAuthSession();

  return (
    <DashboardOverviewContent
      key={JSON.stringify(session)}
    />
  );
}

function DashboardOverviewContent() {
  const [earnedBadges, setEarnedBadges] =
    useState<EarnedBadge[] | null>(null);

  const [badgeError, setBadgeError] = useState(false);
  const [badgeRevision, setBadgeRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setBadgeError(false);
    setEarnedBadges(null);

    certificatesApi.achievements(controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setEarnedBadges(data.results.map(item => ({
            id: item.id,
            label: item.label,
            icon: AchievementAward,
            colorClass: "bg-violet-50 text-primary",
          })));
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setBadgeError(true);
        }
      });

    return () => controller.abort();
  }, [badgeRevision]);

  const achievementsSection = badgeError ? (
    <div className="rounded-xl bg-white p-4 text-sm">
      <p role="alert">Unable to load achievements.</p>
      <button
        type="button"
        className="mt-2 font-semibold text-primary"
        onClick={() => setBadgeRevision(value => value + 1)}
      >
        Try again
      </button>
    </div>
  ) : earnedBadges === null ? (
    <LoadingSkeleton kind="compact" label="Loading achievements..." />
  ) : (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {earnedBadges.map((badge, index) => {
        const Icon = [Trophy, Target, CheckCircle2, GraduationCap][index % 4];
        return (
          <div key={badge.id}
            className="group rounded-2xl border border-violet-100 bg-violet-50/60 p-4 text-center transition hover:-translate-y-1 hover:shadow-md">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-purple-700 shadow-sm">
              <Icon size={23} />
            </div>
            <p className="text-xs font-semibold leading-relaxed text-slate-700">
              {badge.label}
            </p>
          </div>
        );
      })}
      {earnedBadges.length === 0 && (
        <p className="col-span-full rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
          Complete your first lesson to start earning achievements.
        </p>
      )}
    </div>
  );

  const [stats, setStats] = useState<StudentDashboard | null>(null);
  const [error, setError] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setError(false);
    setStats(null);

    dashboardApi.student(controller.signal)
      .then(data => {
        if (!controller.signal.aborted) setStats(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });

    return () => controller.abort();
  }, [revision]);
  const { profile } = useStudentProfile();
  const userName = profile?.first_name?.trim() || "Student";

  if (!stats) {
    return (
      <div className="rounded-xl bg-white p-6 text-sm text-gray-600">
        {error ? (
          <>
            <p role="alert">Unable to load dashboard statistics.</p>
            <button
              className="mt-3 font-semibold text-primary"
              onClick={() => setRevision(value => value + 1)}
            >
              Try again
            </button>
          </>
        ) : "Loading dashboard..."}
      </div>
    );
  }

  const progress = Math.max(
    0, Math.min(100, stats.progress_percentage)
  );

  const activity = stats.weekly_activity;
  const weeklyTotal = activity.reduce(
    (total, day) => total + day.completed_lessons, 0
  );
  const peak = Math.max(1, ...activity.map(day => day.completed_lessons));
  const activeDays = activity.filter(day => day.completed_lessons > 0).length;

  const metrics = [
    { label: "Lessons completed", value: stats.completed_lessons, icon: BookOpen, tone: "bg-violet-100 text-violet-700" },
    { label: "Courses completed", value: stats.completed_courses, icon: GraduationCap, tone: "bg-emerald-100 text-emerald-700" },
    { label: "Certificates earned", value: stats.certificates_issued ?? "—", icon: Trophy, tone: "bg-amber-100 text-amber-700" },
    { label: "Milestones earned", value: earnedBadges?.length ?? "—", icon: Target, tone: "bg-indigo-100 text-indigo-700" },
  ];

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 pb-10">

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-purple-700">
            Your learning space
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Learning overview
          </h1>
        </div>
        <Link to="/dashboard/course"
          className="inline-flex items-center gap-2 rounded-xl border border-purple-100 bg-white px-4 py-3 text-sm font-semibold text-purple-700 transition hover:bg-purple-50">
          <Compass size={17} /> Explore courses
        </Link>
      </div>

      <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#26043e] via-[#650c91] to-[#981cc4] p-6 text-white shadow-xl shadow-purple-900/10 sm:p-9">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border-[45px] border-white/5" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 right-20 h-96 w-96 rounded-full border-[55px] border-white/5" />

        <div className="relative flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium">
              <Sparkles size={14} /> Learn. Grow. Achieve.
            </div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome back, {userName}!
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-purple-100 sm:text-base">
              {stats.total_lessons > 0
                ? `You have completed ${stats.completed_lessons} of ${stats.total_lessons} lessons. Keep building your skills and moving towards your goals.`
                : "Your next opportunity starts here. Discover new skills and begin your learning journey."}
            </p>
            <Link to="/dashboard/course"
              className="mt-6 inline-flex items-center gap-3 rounded-xl bg-white px-5 py-3 text-sm font-bold text-purple-800 shadow-lg transition hover:bg-purple-50">
              {stats.in_progress_courses > 0 ? "Continue learning" : "Discover courses"}
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="relative mx-auto h-36 w-36 shrink-0 sm:mx-3 sm:h-44 sm:w-44">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="60" cy="60" r="51" fill="none" stroke="white" strokeOpacity=".16" strokeWidth="9" />
              <circle cx="60" cy="60" r="51" fill="none" stroke="white" strokeWidth="9"
                strokeLinecap="round" pathLength="100"
                strokeDasharray={`${progress} 100`} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold">{progress}%</span>
              <span className="mt-1 text-xs text-purple-100">Overall progress</span>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {metrics.map(metric => (
          <div key={metric.label}
            className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5">
            <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${metric.tone}`}>
              <metric.icon size={21} />
            </div>
            <p className="text-3xl font-bold tracking-tight text-slate-900">{metric.value}</p>
            <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">{metric.label}</p>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6 xl:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Activity size={20} className="text-purple-700" /> Learning activity
              </h3>
              <p className="mt-1 text-sm text-slate-500">Your lesson completion activity</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-600">
              Last 7 days
            </span>
          </div>

          <div className="mt-6 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">{weeklyTotal}</span>
            <span className="text-sm text-slate-500">lessons completed</span>
          </div>

          <div className="mt-6 flex h-44 items-end gap-2 sm:gap-5">
            {activity.map(day => (
              <div key={day.date} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                <div className="group relative flex h-32 w-full max-w-12 items-end overflow-visible rounded-xl bg-violet-50">
                  <div title={`${day.completed_lessons} lessons completed`}
                    className="w-full rounded-xl bg-gradient-to-t from-purple-800 to-fuchsia-500 transition-all"
                    style={{ height: `${day.completed_lessons / peak * 100}%` }} />
                  <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-semibold text-purple-700">
                    {day.completed_lessons}
                  </span>
                </div>
                <span className="text-xs text-slate-500">{day.day}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
              <Flame size={25} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Learning consistency</h3>
              <p className="text-xs text-slate-500">Activity over the last 7 days</p>
            </div>
          </div>

          <p className="mt-6 text-3xl font-bold text-slate-900">
            {activeDays}<span className="ml-1 text-sm font-normal text-slate-500">/ 7 active days</span>
          </p>

          <div className="mt-4 flex justify-between gap-1">
            {activity.map(day => (
              <div key={day.date} className="flex flex-1 flex-col items-center gap-2">
                <div className={`flex h-8 w-8 items-center justify-center rounded-full ${day.completed_lessons > 0 ? "bg-orange-100 text-orange-600" : "bg-slate-100 text-slate-300"}`}>
                  {day.completed_lessons > 0 ? <CheckCircle2 size={17} /> : <span className="h-2 w-2 rounded-full bg-current" />}
                </div>
                <span className="text-[10px] text-slate-500">{day.day}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
            {[
              { label: "Completed", value: stats.completed_courses, color: "bg-emerald-500" },
              { label: "In progress", value: stats.in_progress_courses, color: "bg-purple-600" },
              { label: "Not started", value: stats.not_started_courses, color: "bg-orange-400" },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-2 text-sm">
                <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                <span className="flex-1 text-slate-600">{item.label}</span>
                <span className="font-bold text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Your learning library</h3>
            <p className="mt-1 text-sm text-slate-500">Recently enrolled courses</p>
          </div>
          <Link to="/dashboard/course" className="text-sm font-semibold text-purple-700">
            View courses
          </Link>
        </div>

        {stats.recent_courses.length > 0 ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {stats.recent_courses.map(course => (
              <Link key={course.course_id}
                to={`/dashboard/course?id=${course.course_id}`}
                className="group flex items-center gap-4 rounded-2xl border border-slate-100 p-4 transition hover:border-purple-200 hover:bg-violet-50/50">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-900 to-purple-500 text-white">
                  <BookOpen size={24} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-purple-700">Your course</p>
                  <p className="mt-1 font-semibold text-slate-900">{course.title}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <Clock size={12} /> Open course
                  </p>
                </div>
                <ArrowRight size={18} className="shrink-0 text-purple-700 transition group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-violet-50 p-6 text-center">
            <BookOpen className="mx-auto text-purple-700" size={28} />
            <p className="mt-3 font-semibold text-slate-800">Start your first course</p>
            <Link to="/dashboard/course" className="mt-3 inline-block text-sm font-bold text-purple-700">
              Explore the course library
            </Link>
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <Trophy size={21} className="text-purple-700" /> Achievements and milestones
        </h3>
        <p className="mb-5 mt-1 text-sm text-slate-500">
          Celebrate every step of your learning journey.
        </p>
        {achievementsSection}
      </section>

      <section className="overflow-hidden rounded-3xl border border-purple-100 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-violet-50 to-fuchsia-50 px-6 py-5">
          <h3 className="flex items-center gap-2 text-lg font-bold text-purple-900">
            <GraduationCap size={23} /> Your credentials
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Showcase your accomplishments with Allnova certificates.
          </p>
        </div>
        <div className="p-3 sm:p-5">
          <StudentCertificates />
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-purple-100 bg-violet-50/60 p-5">
        <div className="flex items-center gap-3">
          <Compass size={25} className="shrink-0 text-purple-700" />
          <div>
            <h3 className="font-bold text-slate-900">Build your next skill</h3>
            <p className="mt-1 text-sm text-slate-500">Discover learning paths and new opportunities.</p>
          </div>
        </div>
        <Link to="/dashboard/career-map"
          className="inline-flex items-center gap-2 rounded-xl bg-purple-700 px-4 py-3 text-sm font-semibold text-white hover:bg-purple-800">
          Explore career map <ArrowRight size={16} />
        </Link>
      </section>

    </div>
  );
}
