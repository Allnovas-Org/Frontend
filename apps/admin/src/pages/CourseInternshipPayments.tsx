import { adminLearningApi } from "../services/adminLearningApi";
import { useFinancialData, financialMoney } from "../services/useFinancialData";
import { useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
export default function CourseInternshipPayments() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const statistics = useFinancialData<any>(
    signal => adminLearningApi.financialStatistics(signal)
  );

  const history = useFinancialData<any>(
    signal => adminLearningApi.financialHistory(signal)
  );

  const transactions = useFinancialData<any>(
    signal => adminLearningApi.financialTransactions(page, "", "", signal),
    String(page)
  );

  const internship = useFinancialData<any>(
    signal => adminLearningApi.internshipFinancialStatus(signal)
  );

  const withdrawals = useFinancialData<any>(
    signal => adminLearningApi.withdrawalSummary(signal)
  );

  const details = useFinancialData<any>(
    signal => selectedId
      ? adminLearningApi.financialTransaction(selectedId, signal)
      : Promise.resolve(null),
    selectedId ?? ""
  );

  const [withdrawalPage, setWithdrawalPage] = useState(1);

  const withdrawalRecords = useFinancialData<any>(
    signal => adminLearningApi.withdrawalRecords(withdrawalPage, signal),
    String(withdrawalPage)
  );

  const selectedPayment = details.data;
  const totals = statistics.data;

  const paymentCards = [
    { title: "Total Course Payments", amount: financialMoney(totals?.gross_minor) },
    { title: "Tutor Earnings", amount: financialMoney(totals?.tutor_earnings_minor) },
    { title: "Allnova Commission", amount: financialMoney(totals?.commission_minor) },
    { title: "Net Platform Revenue", amount: financialMoney(totals?.platform_net_minor) },
  ];

  const gross = totals?.gross_minor ?? 0;

  const revenueBreakdownData = gross > 0 ? [
    { name: "Tutor earnings", value: totals.tutor_earnings_minor / gross * 100, color: "#6855F5" },
    { name: "Allnova commission", value: totals.commission_minor / gross * 100, color: "#047857" },
  ] : [];

  const monthlyPaymentData = (history.data?.results ?? []).map((record: any) => ({
    month: record.month,
    revenue: record.gross_minor / 100,
    earnings: record.tutor_earnings_minor / 100,
    commission: record.commission_minor / 100,
  }));

  const recentTransactions = transactions.data?.results ?? [];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold text-gray-900">
        Payment Overview
      </h1>

      <p className="mt-2 text-sm text-gray-600">
        Verified course test payments · NGN · Read-only reporting
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {paymentCards.map((card, index) => (
          <div
            key={index}
            className="rounded-xl bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-gray-600">{card.title}</p>

            <h2 className="mt-5 text-2xl font-semibold text-gray-900">
              {card.amount}
            </h2>

            <span className="mt-4 inline-block rounded-full bg-purple-50 px-2 py-1 text-xs text-purple-700">
              Test mode
            </span>
          </div>
        ))}
      </div>
<div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">   
{/* Monthly Revenue vs Payouts Chart */}
<div className="min-w-0 rounded-xl border border-gray-200 bg-white p-5 lg:col-span-2">
  <h2 className="mb-6 text-sm font-semibold text-gray-900">
    Monthly course payments and earnings
  </h2>

  <div className="h-72 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={monthlyPaymentData}>
        <XAxis
          dataKey="month"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: "#6B7280" }}
        />
        <YAxis hide />
        <Tooltip formatter={(value: any) => financialMoney(Math.round(Number(value) * 100))} />
        <Bar
          dataKey="revenue"
          fill="#EDE9FE"
          barSize={48}
          radius={[4, 4, 0, 0]}
        />
        <Line
          type="monotone"
          dataKey="earnings"
          stroke="#6855F5"
          strokeWidth={3}
          dot={false}
        />
        <Line
          type="monotone"
          dataKey="commission"
          stroke="#047857"
          strokeWidth={2}
          strokeDasharray="4 4"
          dot={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  </div>
</div>

{/* Revenue Breakdown Chart */}
<div className="min-w-0 rounded-xl border border-gray-200 bg-white p-5">
  <h2 className="mb-4 text-sm font-semibold text-gray-900">
    Course payment allocation
  </h2>

  <div className="relative h-48 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={revenueBreakdownData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={75}
          stroke="none"
        >
          {revenueBreakdownData.map((entry) => (
            <Cell key={entry.name} fill={entry.color} />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>

    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
      <span className="text-sm font-bold text-gray-900">{gross > 0 ? "100%" : "—"}</span>
      <span className="text-xs text-gray-500">Total</span>
    </div>
  </div>

  <div className="mt-4 space-y-3">
    {revenueBreakdownData.map((item) => (
      <div key={item.name} className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-2 text-gray-600">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          {item.name}
        </span>
        <span className="font-semibold text-gray-900">{item.value.toFixed(1)}%</span>
      </div>
    ))}
  </div>
</div>

</div>
<div className="mt-8">
  <div className="flex items-center justify-between">
    <h2 className="text-sm font-semibold uppercase text-gray-900">
      Recent Transactions
    </h2>
    <span className="text-xs text-gray-500">
      {transactions.data?.count ?? "—"} records
    </span>
  </div>
  <div className="mt-4 overflow-x-auto rounded-xl border border-gray-200 bg-white">
  <table className="w-full min-w-[850px] text-left text-sm">
    <thead className="bg-purple-50 text-gray-900">
      <tr>
        {[
          "Student ID",
          "Payment ID",
          "Course",
          "Payment stage",
          "Amount",
          "Status",
          "Action",
        ].map((heading) => (
          <th key={heading} className="px-4 py-4 font-semibold">
            {heading}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
  {recentTransactions.map((transaction: any) => (
    <tr key={transaction.id} className="border-t border-gray-200">
      <td className="px-4 py-4">
        <p className="font-medium text-gray-900 break-all">{transaction.student_id}</p>
        <p className="text-xs text-gray-500">Student</p>
      </td>
      <td className="px-4 py-4 break-all">{transaction.id}</td>
      <td className="px-4 py-4">{transaction.course_title}</td>
      <td className="px-4 py-4 capitalize">{transaction.stage}</td>
      <td className="px-4 py-4 font-medium">{financialMoney(transaction.gross_minor)}</td>
      <td className="px-4 py-4">
        <span className="rounded-full bg-green-100 px-3 py-1 text-xs text-green-700">
          Verified test
        </span>
      </td>
      <td className="px-4 py-4">
        <button type="button" onClick={() => setSelectedId(transaction.id)} className="font-medium text-purple-700">
          View
        </button>
      </td>
    </tr>
  ))}

  {transactions.loading && (
    <tr><td colSpan={7} className="p-8 text-center text-gray-500">Loading transactions...</td></tr>
  )}

  {transactions.error && (
    <tr><td colSpan={7} className="p-8 text-center text-red-600">{transactions.error}</td></tr>
  )}

  {!transactions.loading && !transactions.error && recentTransactions.length === 0 && (
    <tr><td colSpan={7} className="p-8 text-center text-gray-500">No verified test payments yet.</td></tr>
  )}
</tbody>
  </table>
</div>
</div>
      <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
        <button type="button" disabled={!transactions.data?.previous}
          onClick={() => setPage(value => value - 1)}
          className="rounded-lg border px-4 py-2 disabled:opacity-40">
          Previous
        </button>
        <span>Page {page}</span>
        <button type="button" disabled={!transactions.data?.next}
          onClick={() => setPage(value => value + 1)}
          className="rounded-lg border px-4 py-2 disabled:opacity-40">
          Next
        </button>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="font-semibold text-gray-900">Internship payments</h2>
          <p className="mt-3 text-sm text-gray-500">
            {internship.loading ? "Loading availability..." :
              internship.error ? internship.error :
              "Internship payment processing is unavailable."}
          </p>
          <p className="mt-3 text-sm text-gray-500">Total payments: —</p>
          <p className="mt-2 text-sm text-gray-500">Pending payouts: —</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="font-semibold text-gray-900">Tutor withdrawals</h2>
          {withdrawals.loading && <p className="mt-3 text-sm text-gray-500">Loading withdrawal status...</p>}
          {withdrawals.error && <p role="alert" className="mt-3 text-sm text-red-600">{withdrawals.error}</p>}
          <p className="mt-3 text-sm text-gray-500">
            Blocked test records: {withdrawals.data?.blocked_count ?? "—"}
          </p>
          <p className="mt-2 text-sm text-gray-500">
            Transferable: {financialMoney(withdrawals.data?.transferable_minor)}
          </p>
          <p className="mt-2 text-sm text-gray-500">Live withdrawals disabled.</p>
        </div>
      </div>

      {[
        ["Statistics", statistics],
        ["Monthly history", history],
        ["Transactions", transactions],
        ["Internship status", internship],
        ["Withdrawal status", withdrawals],
      ].map(([label, result]: any) => (
        <div key={label}>
          {result.loading && <p role="status" className="mt-2 text-xs text-gray-500">Loading {label.toLowerCase()}...</p>}
          {result.error && (
            <p role="alert" className="mt-2 text-sm text-red-600">
              {label}: {result.error}
              <button type="button" onClick={result.retry} className="ml-3 text-purple-700">Retry</button>
            </p>
          )}
        </div>
      ))}

      <section className="mt-6 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="font-semibold text-gray-900">Withdrawal Records</h2>

        <p className="mt-2 text-xs text-gray-500">
          Read-only test records. Bank transfers remain disabled.
        </p>

        {withdrawalRecords.loading && (
          <p role="status" className="mt-4 text-sm text-gray-500">Loading withdrawal records...</p>
        )}

        {withdrawalRecords.error && (
          <p role="alert" className="mt-4 text-sm text-red-600">
            {withdrawalRecords.error}
            <button type="button" onClick={withdrawalRecords.retry}
              className="ml-3 text-purple-700">Retry</button>
          </p>
        )}

        {withdrawalRecords.data && (
          <>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-purple-50">
                  <tr>
                    {["Tutor ID", "Amount", "Fee", "Net amount", "Status", "Created"].map(label => (
                      <th key={label} className="p-3 font-medium">{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {withdrawalRecords.data.results.map((record: any) => (
                    <tr key={record.id} className="border-t border-gray-200">
                      <td className="p-3 break-all">{record.tutor_id}</td>
                      <td className="p-3">{financialMoney(record.amount_minor)}</td>
                      <td className="p-3">{financialMoney(record.fee_minor)}</td>
                      <td className="p-3">{financialMoney(record.net_minor)}</td>
                      <td className="p-3">
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs text-amber-700">
                          {record.status}
                        </span>
                      </td>
                      <td className="p-3">{record.created_at}</td>
                    </tr>
                  ))}
                  {withdrawalRecords.data.results.length === 0 && (
                    <tr><td colSpan={6} className="p-8 text-center text-gray-500">
                      No withdrawal records.
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between text-sm">
              <button type="button"
                disabled={!withdrawalRecords.data.previous}
                onClick={() => setWithdrawalPage(value => value - 1)}
                className="rounded-lg border px-3 py-2 disabled:opacity-40">
                Previous
              </button>

              <span>Page {withdrawalPage}</span>

              <button type="button"
                disabled={!withdrawalRecords.data.next}
                onClick={() => setWithdrawalPage(value => value + 1)}
                className="rounded-lg border px-3 py-2 disabled:opacity-40">
                Next
              </button>
            </div>
          </>
        )}
      </section>

      {selectedId && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSelectedId(null)} />

          <div role="dialog" aria-modal="true" aria-label="Payment details"
            className="absolute right-0 top-0 h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-xl">

            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Payment Details</h2>
              <button type="button" onClick={() => setSelectedId(null)} aria-label="Close payment details" className="text-2xl">×</button>
            </div>

            {details.loading && <p className="mt-5 text-sm text-gray-500">Loading details...</p>}

            {details.error && (
              <p role="alert" className="mt-5 text-sm text-red-600">
                {details.error}
                <button type="button" onClick={details.retry} className="ml-3 text-purple-700">Retry</button>
              </p>
            )}

            {selectedPayment && (
              <>
                <div className="mt-6 rounded-xl bg-gray-50 p-5">
                  <p className="text-xs uppercase text-gray-500">Verified test payment</p>
                  <h3 className="mt-2 text-3xl font-bold">{financialMoney(selectedPayment.gross_minor)}</h3>
                  <p className="mt-2 text-sm text-gray-600">{selectedPayment.course_title}</p>
                </div>

                <h3 className="mt-6 text-xs font-semibold uppercase text-gray-500">Payment Breakdown</h3>

                <div className="mt-3 overflow-hidden rounded-lg bg-gray-50">
                  {[
                    ["Gross payment", selectedPayment.gross_minor],
                    ["Tutor earnings", selectedPayment.tutor_earnings_minor],
                    ["Allnova commission", selectedPayment.commission_minor],
                    ["Collection fee", selectedPayment.collection_fee_minor],
                    ["Net platform revenue", selectedPayment.platform_net_minor],
                  ].map(([label, amount]) => (
                    <div key={String(label)} className="flex justify-between border-b border-gray-200 p-3 text-sm">
                      <span className="text-gray-500">{label}</span>
                      <strong>{financialMoney(amount)}</strong>
                    </div>
                  ))}
                </div>

                <h3 className="mt-6 text-xs font-semibold uppercase text-gray-500">Transaction information</h3>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  {[
                    ["Transaction ID", selectedPayment.id],
                    ["Order ID", selectedPayment.order_id],
                    ["Student ID", selectedPayment.student_id],
                    ["Tutor ID", selectedPayment.tutor_id],
                    ["Stage", selectedPayment.stage],
                    ["Verified at", selectedPayment.verified_at],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">{label}</p>
                      <p className="mt-1 break-all text-xs font-medium">{value}</p>
                    </div>
                  ))}
                </div>

                <p className="mt-6 rounded-lg bg-purple-50 p-3 text-xs text-purple-700">
                  Test record only. No real money, refunds or transfers.
                </p>
              </>
            )}

            <button type="button" onClick={() => setSelectedId(null)}
              className="mt-6 w-full rounded-lg border border-gray-300 py-3 text-gray-700">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
