import PersonRecordDetails from "./PersonRecordDetails";

export default function AcademicOperations({
  kind,
  id,
}: {
  kind: "courses" | "paths";
  id: string;
}) {
  return (
    <section className="mt-5 rounded-xl border border-gray-200 bg-white p-4">
      <h3 className="font-semibold">
        {kind === "courses"
          ? "Course curriculum and academic records"
          : "Learning path structure and records"}
      </h3>

      <PersonRecordDetails
        key={`${kind}-${id}`}
        userId={id}
        endpoint={`/api/v1/admin/learning/${kind}/`}
        endpointSuffix={
          kind === "courses" ? "/operations/" : "/"
        }
        tabs={
          kind === "courses"
            ? [
                { key: "modules", label: "Modules" },
                { key: "lessons", label: "Lessons" },
                { key: "assessments", label: "Assessments" },
                { key: "attempts", label: "Results" },
                { key: "enrollments", label: "Enrollments" },
                { key: "student_reviews", label: "Student reviews" },
                { key: "reviews", label: "Review history" },
              ]
            : [
                { key: "stages", label: "Stages" },
                { key: "courses", label: "Courses" },
                { key: "enrollments", label: "Enrollments" },
                { key: "submissions", label: "Final projects" },
                { key: "reviews", label: "Review history" },
              ]
        }
      />
    </section>
  );
}
