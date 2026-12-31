import { AllnovaSignatureArrow as ArrowRight } from "../../../../../../shared/ui/AllnovaArrows";
import { LoadingSkeleton } from '../../../shared/components/LoadingSkeleton'
import { useEffect, useState } from "react";
import { ArrowDownLeft, Clock3, CreditCard, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuthSession } from "../../../shared/hooks/useAuthSession";
import {
  studentPaymentsApi,
  formatMinor,
  type PaymentHistory,
} from "../../../shared/api/studentPayments";

type EarningTab = "Overview" | "Transactions";

export function EarningPage() {
  const { session } = useAuthSession();

  return (
    <StudentFinancialDashboard
      key={session?.profile.id ?? "anonymous"}
    />
  );
}

function StudentFinancialDashboard() {
  const [activeTab, setActiveTab] =
    useState<EarningTab>("Overview");

  const [history, setHistory] =
    useState<PaymentHistory | null>(null);

  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    setHistory(null);

    studentPaymentsApi.list(page, controller.signal)
      .then(result => {
        if (!controller.signal.aborted) {
          setHistory(result);
        }
      })
      .catch(failure => {
        if (!controller.signal.aborted) {
          setError(
            failure instanceof Error
              ? failure.message
              : "Unable to load payment history.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [page, revision]);

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#7800B3]">
            Your creator workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-950">
            Earnings
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Track your learning finances and course payments.
          </p>
        </div>

        <button
          type="button"
          disabled
          className="inline-flex items-center gap-2 rounded-lg bg-[#7800B3] px-4 py-2.5 text-sm font-semibold text-white opacity-50"
        >
          Set up payouts
        </button>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          icon={<Wallet size={19} />}
          label="Available balance"
          value="Unavailable"
          footnote="Payout service not enabled"
          accent="violet"
        />
        <MetricCard
          icon={<ArrowDownLeft size={19} />}
          label="Total earned"
          value="—"
          footnote="Verified rewards unavailable"
          accent="emerald"
        />
        <MetricCard
          icon={<Clock3 size={19} />}
          label="Pending"
          value="—"
          footnote="Stipend processing unavailable"
          accent="amber"
        />
      </div>

      <section className="mt-5 flex flex-col items-center rounded-2xl border border-violet-100 bg-white px-6 py-10 text-center shadow-sm">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-50 text-[#7800B3]">
          <CreditCard size={25} />
        </span>

        <h2 className="mt-4 text-lg font-bold text-gray-900">
          Payouts
        </h2>

        <p className="mt-1 max-w-md text-sm text-gray-500">
          Student rewards and internship payouts are not
          available yet. Bank details are not required.
        </p>
      </section>

      <div
        className="mt-7 flex gap-5 border-b border-gray-200"
        role="tablist"
        aria-label="Earnings views"
      >
        {(["Overview", "Transactions"] as const).map(tab => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={`border-b-2 px-1 pb-3 text-sm font-semibold ${
              activeTab === tab
                ? "border-[#7800B3] text-[#7800B3]"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "Overview" ? (
        <section className="mt-5 rounded-2xl border border-gray-200 bg-white p-5">
          <h2 className="font-bold text-gray-900">
            Earning activity
          </h2>
          <div className="flex min-h-48 items-center justify-center text-center text-sm text-gray-500">
            Verified earning activity will appear here
            when rewards are available.
          </div>
        </section>
      ) : (
        <section className="mt-5 overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 px-5 py-4">
            <h2 className="font-bold text-gray-900">
              Course payment orders
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Test-mode orders only. Order totals do not
              represent confirmed payments.
            </p>
          </div>

          {loading && (
            <LoadingSkeleton kind="table" label="Loading payment history..." />
          )}

          {error && (
            <div role="alert" className="p-5 text-sm text-gray-600">
              {error}
              <button
                type="button"
                onClick={() => setRevision(value => value + 1)}
                className="ml-3 font-semibold text-[#7800B3]"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && history?.results.length === 0 && (
            <p className="p-8 text-center text-sm text-gray-500">
              No course payment orders yet.
            </p>
          )}

          <div className="divide-y divide-gray-100">
            {history?.results.map(order => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-50 text-[#7800B3]">
                    <CreditCard size={17} />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {order.course_title}
                    </p>
                    <p className="mt-1 text-xs capitalize text-gray-500">
                      Order status: {order.status}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-900">
                    {formatMinor(order.amount_minor)}
                  </span>
                  <Link
                    to={`/dashboard/course?id=${encodeURIComponent(order.course_id)}`}
                    className="flex items-center gap-1 text-xs font-semibold text-[#7800B3]"
                  >
                    View course <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {history && (
            <div className="flex items-center justify-between border-t border-gray-100 p-4 text-xs text-gray-500">
              <button
                type="button"
                disabled={!history.previous || loading}
                onClick={() => setPage(value => value - 1)}
                className="rounded-lg border px-3 py-2 disabled:opacity-40"
              >
                Previous
              </button>
              <span>Page {page} · {history.count} orders</span>
              <button
                type="button"
                disabled={!history.next || loading}
                onClick={() => setPage(value => value + 1)}
                className="rounded-lg border px-3 py-2 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </section>
      )}

      <p className="mt-5 text-xs leading-5 text-gray-500">
        Test payments do not create withdrawable balances
        or production course access.
      </p>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  footnote,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  footnote: string;
  accent: string;
}) {
  const accents: Record<string, string> = {
    violet: "bg-violet-50 text-[#7800B3]",
    emerald: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
  };

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5">
      <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${accents[accent]}`}>
        {icon}
      </span>
      <p className="mt-4 text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-gray-950">{value}</p>
      <p className="mt-2 text-xs text-gray-500">{footnote}</p>
    </section>
  );
}
