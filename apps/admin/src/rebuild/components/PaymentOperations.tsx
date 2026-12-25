import OperationsDirectory from "./OperationsDirectory";

export default function PaymentOperations() {
  return (
    <OperationsDirectory
      title="Learning payment orders"
      description="Inspect payment attempts, verification records and installment plans."
      endpoint="/api/v1/admin/learning/payment-orders/"
      testMode
      columns={[
        { key: "course_title", label: "Course" },
        { key: "amount_minor", label: "Order amount", format: "money" },
        { key: "status_label", label: "Status" },
        { key: "provider", label: "Provider" },
        { key: "created_at", label: "Created", format: "date" },
        { key: "verified_at", label: "Verified", format: "date" },
      ]}
      tabs={[
        { key: "attempts", label: "Payment attempts" },
        { key: "plans", label: "Payment plan" },
        { key: "ledger", label: "Ledger" },
        { key: "entitlements", label: "Course access" },
      ]}
    />
  );
}
