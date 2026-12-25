import OperationsDirectory from "./OperationsDirectory";

export default function AchievementOperations() {
  return (
    <OperationsDirectory
      title="Student achievements"
      description="Achievement records awarded through actual learning activity."
      endpoint="/api/v1/admin/learning/achievements/"
      searchable={false}
      columns={[
        { key: "title", label: "Achievement" },
        { key: "student_id", label: "Student reference" },
        { key: "awarded_at", label: "Awarded", format: "date" },
      ]}
    />
  );
}
