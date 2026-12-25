import OperationsDirectory from "./OperationsDirectory";

export default function WithdrawalOperations() {
  return (
    <OperationsDirectory
      title="Tutor withdrawal records"
      description="Recorded test requests. Withdrawals remain blocked and transferable funds are zero."
      endpoint="/api/v1/admin/learning/tutor-withdrawals/"
      searchable={false}
      testMode
      columns={[
        { key: "id", label: "Reference" },
        { key: "amount_minor", label: "Requested", format: "money" },
        { key: "fee_minor", label: "Fee", format: "money" },
        { key: "net_minor", label: "Net amount", format: "money" },
        { key: "transferable_minor", label: "Transferable", format: "money" },
        { key: "status", label: "Status" },
        { key: "created_at", label: "Date", format: "date" },
      ]}
    />
  );
}
