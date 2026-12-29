import StudentAcademicRecords, {
  type AcademicCollection
} from "./StudentAcademicRecords";
import { useEffect, useState } from "react";
import { request } from "../data/liveAccount";

interface Enrollment {
  id: string;
  title: string;
  enrolled_at: string;
  access_type: string;
  total_lessons: number | null;
  completed_lessons: number | null;
  progress: number | null;
}

interface StudentDetail {
  user_id: string;
  location: string;
  headline: string;
  biography: string;
  career_goal: string;
  skills: unknown;
  interests: unknown;
  setup_completed: boolean;
  onboarding_step: number;
  course_count: number | null;
  courses: Enrollment[] | null;
  paths: AcademicCollection | null;
  assessments: AcademicCollection | null;
  internships: AcademicCollection | null;
  certificates: AcademicCollection | null;

}

function Tags({ values }: { values: unknown }) {
  const items = Array.isArray(values)
    ? values.filter((v): v is string => typeof v === "string")
    : [];

  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {items.length ? items.map((item, i) => (
        <span key={`${item}-${i}`}
          className="rounded-full bg-purple-50 px-3 py-1 text-xs text-purple-700">
          {item}
        </span>
      )) : <span className="text-gray-500">Not provided</span>}
    </div>
  );
}

export default function StudentProfileDetails(
  { userId }: { userId: string }
) {
  const [data, setData] = useState<StudentDetail | null>(null);
  const [error, setError] = useState(false);
  const [revision, setRevision] = useState(0);
  const [tab, setTab] = useState<"Overview" | "Courses" | "Paths" | "Assessments" | "Internships" | "Certificates">("Overview");

  useEffect(() => {
    const controller = new AbortController();
    setData(null);
    setError(false);

    request<StudentDetail>(
      `/api/v1/admin/learning/students/${encodeURIComponent(userId)}/`,
      { signal: controller.signal }
    ).then(result => {
      if (!controller.signal.aborted) {
        if (result.user_id !== userId) {
          throw new Error("Unexpected student record");
        }
        setData(result);
      }
    }).catch(() => {
      if (!controller.signal.aborted) setError(true);
    });

    return () => controller.abort();
  }, [userId, revision]);

  if (error) return (
    <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4">
      <p>Student details could not be loaded.</p>
      <button type="button"
        onClick={() => setRevision(v => v + 1)}
        className="mt-2 font-medium text-purple-700">
        Try again
      </button>
    </div>
  );

  if (!data) return (
    <div role="status" className="mt-5 animate-pulse rounded-lg bg-gray-100 p-6">
      Loading student profile...
    </div>
  );

  return (
    <div className="mt-6 border-t border-gray-200 pt-4">
      <div className="mb-4 flex flex-wrap gap-x-4 gap-y-2 border-b border-gray-200">
        {(["Overview", "Courses", "Paths", "Assessments", "Internships", "Certificates"] as const).map(item => (
          <button key={item} type="button"
            aria-pressed={tab === item}
            onClick={() => setTab(item)}
            className={`border-b-2 px-2 pb-3 font-medium ${
              tab === item
                ? "border-purple-700 text-purple-700"
                : "border-transparent text-gray-500"
            }`}>
            {item}
          </button>
        ))}
      </div>

      {tab === "Overview" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-purple-50 p-3">
              <p className="text-xs text-gray-500">Course enrollments</p>
              <p className="mt-1 text-xl font-semibold text-purple-800">
                {data.course_count ?? "—"}
              </p>
            </div>
            <div className="rounded-lg bg-gray-50 p-3">
              <p className="text-xs text-gray-500">Onboarding</p>
              <p className="mt-1 font-semibold">
                {data.setup_completed ? "Completed" : `Step ${data.onboarding_step}`}
              </p>
            </div>
          </div>

          {[
            ["Professional headline", data.headline],
            ["Location", data.location],
            ["Biography", data.biography],
            ["Career goal", data.career_goal],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-xs font-medium text-gray-500">{label}</p>
              <p className="mt-1 whitespace-pre-wrap break-words">
                {value || "Not provided"}
              </p>
            </div>
          ))}

          <div>
            <p className="font-medium">Skills</p>
            <Tags values={data.skills} />
          </div>
          <div>
            <p className="font-medium">Interests</p>
            <Tags values={data.interests} />
          </div>
        </div>
      ) : tab === "Courses" ? (
        <div className="space-y-3">
          {data.courses === null ? (
            <p className="text-gray-500">Enrollment records are restricted.</p>
          ) : data.courses.length === 0 ? (
            <div className="rounded-lg bg-gray-50 p-6 text-center text-gray-500">
              No course enrollments yet.
            </div>
          ) : data.courses.map(course => (
            <article key={course.id}
              className="rounded-lg border border-gray-200 p-4">
              <p className="font-semibold">{course.title}</p>
              <p className="mt-1 text-xs text-gray-500">
                Enrolled {new Date(course.enrolled_at).toLocaleDateString("en-GB")}
              </p>
              <div className="mt-3 flex justify-between text-xs">
                <span>Lesson completion</span>
                <span>{course.progress === null ? "Unavailable" : `${course.progress}%`}</span>
              </div>
              {course.progress !== null && (
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
                  <div className="h-full rounded-full bg-purple-600"
                    style={{ width: `${course.progress}%` }} />
                </div>
              )}
              {course.total_lessons !== null && (
                <p className="mt-2 text-xs text-gray-500">
                  {course.completed_lessons} of {course.total_lessons} lessons
                </p>
              )}
            </article>
          ))}
          {data.courses && data.course_count !== null &&
            data.course_count > data.courses.length && (
              <p className="text-xs text-gray-500">
                Showing the latest {data.courses.length} of {data.course_count} enrollments.
              </p>
            )}
        </div>
      ) : (
        <StudentAcademicRecords
          label={tab === "Paths" ? "Learning paths" : tab}
          collection={
            tab === "Paths" ? data.paths :
            tab === "Assessments" ? data.assessments :
            tab === "Internships" ? data.internships :
            data.certificates
          }
        />
      )}
    </div>
  );
}
