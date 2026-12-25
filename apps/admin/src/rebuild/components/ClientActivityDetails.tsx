import PersonRecordDetails from "./PersonRecordDetails";
import ClientVerificationDetails from "./ClientVerificationDetails";

export default function ClientActivityDetails({
  userId,
}: {
  userId: string;
}) {
  return (
    <>
      <PersonRecordDetails
        key={userId}
        userId={userId}
        endpoint="/api/v1/admin/people/clients/"
        tabs={[
          { key: "projects", label: "Posted projects" },
          { key: "contracts", label: "Hiring history" },
        ]}
      />
      <ClientVerificationDetails
        key={`verification-${userId}`}
        userId={userId}
      />
    </>
  );
}
