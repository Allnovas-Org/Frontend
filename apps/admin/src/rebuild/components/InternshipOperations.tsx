import OperationsDirectory from "./OperationsDirectory";

export default function InternshipOperations() {
  return (
    <OperationsDirectory
      internshipModeration
      title="Internship management"
      description="Internship listings, employer information and application activity."
      endpoint="/api/v1/admin/learning/internship-catalogue/"
      columns={[
        { key: "title", label: "Internship" },
        { key: "company_name", label: "Company" },
        { key: "work_mode", label: "Work mode" },
        { key: "openings", label: "Openings" },
        { key: "application_count", label: "Applications" },
        { key: "status_label", label: "Status" },
        { key: "deadline", label: "Deadline", format: "date" },
      ]}
      tabs={[
        { key: "applications", label: "Applications" },
        { key: "events", label: "Activity timeline" },
      ]}
    />
  );
}
