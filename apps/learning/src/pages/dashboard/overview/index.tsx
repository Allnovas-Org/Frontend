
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
import { WelcomeCard } from "../../../components/dashboard/shared/WelcomeCard";
import { DailyStreakCard } from "../../../components/dashboard/shared/DailyStreakCard";


import { HeroIllustrationCTA } from "./components/inactive/HeroIllustrationCTA";
import { SkillAssessmentPrompt } from "./components/inactive/SkillAssessmentPrompt";

import { BadgeMilestoneRow } from "./components/active/BadgeMilestoneRow";
import { CurrentProjectsSection } from "./components/active/CurrentProjectsSection";
import { RecommendedCoursesSection } from "./components/active/RecommendedCoursesSection";
import { ActivityChart } from "./components/active/ActivityChart";
import { ProgressStatistics } from "./components/active/ProgressStatistics";
import { UpcomingEventsList } from "./components/active/UpcomingEventsList";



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
    <p role="status" className="text-sm text-gray-500">
      Loading achievements...
    </p>
  ) : (
    <BadgeMilestoneRow badges={earnedBadges} />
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

  if (stats.enrolled_courses === 0 && stats.enrolled_paths === 0) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="flex-1">
            <WelcomeCard
              userName={userName}
              subtitle="Start your tech journey by choosing a learning path tailored for you"
              progress={0}
            />
          </div>
          <DailyStreakCard streakCount={null} filledDays={0} />
        </div>

        <HeroIllustrationCTA />

        <div className="rounded-xl bg-white p-6 shadow-[4px_4px_14px_-2px_rgba(0,0,0,0.08)]">
          <h3 className="mb-3 text-sm font-bold text-gray-900">
            Suggested learning path
          </h3>
          <p className="text-sm text-gray-500">
            Explore available courses and learning paths.
          </p>
          <Link
            to="/courses"
            className="mt-4 inline-block text-sm font-semibold text-primary"
          >
            Explore learning paths
          </Link>
        </div>

        <SkillAssessmentPrompt />
        {achievementsSection}
        <StudentCertificates />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex-1">
          <WelcomeCard
            userName={userName}
            subtitle={`${stats.completed_lessons} of ${stats.total_lessons} lessons completed`}
            progress={stats.progress_percentage}
          />
        </div>
        <DailyStreakCard streakCount={null} filledDays={0} />
      </div>

      <SkillAssessmentPrompt />

      {achievementsSection}
      <StudentCertificates />
      <CurrentProjectsSection projects={[]} />
      <RecommendedCoursesSection courses={[]} />

      {/* 3-column layout: Activity+Events | ProgressStats+CourseHighlight | Challenges */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-1">
          <ActivityChart
            data={stats.weekly_activity.map(day => ({
              day: day.day,
              hours: day.completed_lessons,
            }))}
            totalHours={stats.weekly_activity.reduce(
              (total, day) => total + day.completed_lessons,
              0,
            )}
          />
          <UpcomingEventsList events={[]} />
        </div>

        <div className="flex flex-col gap-4 lg:col-span-1">
          <ProgressStatistics
            totalActivityPercent={stats.progress_percentage}
            inProgress={stats.in_progress_courses}
            completed={stats.completed_courses}
            upcoming={stats.not_started_courses}
          />
          <div className="rounded-xl bg-white p-6 shadow-[4px_4px_14px_-2px_rgba(0,0,0,0.08)]">
            <p className="mb-4 text-sm font-bold text-gray-900">
              Continue learning
            </p>
            {stats.recent_courses.length ? (
              <div className="space-y-3">
                {stats.recent_courses.map(course => (
                  <Link
                    key={course.course_id}
                    to={`/dashboard/course?id=${course.course_id}`}
                    className="block rounded-lg border border-gray-100 p-3 text-sm font-medium text-primary"
                  >
                    {course.title}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No enrolled courses yet.
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-1">
          <div className="rounded-xl bg-white p-6 shadow-[4px_4px_14px_-2px_rgba(0,0,0,0.08)]">
            <p className="mb-3 text-sm font-bold text-gray-900">
              Challenges
            </p>
            <p className="text-sm text-gray-500">
              Challenges are not available yet.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
