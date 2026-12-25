import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { request } from "../data/liveAccount";
import { useFinancialData } from "../../services/useFinancialData";

interface Analytics {
  generated_at: string;
  timezone: string;
  accounts: Record<string, number>;
  freelance: Record<string, number>;
  learning: Record<string, number>;
  community: Record<string, number>;
  support: Record<string, number>;
  registration_trend: {
    date: string;
    registrations: number;
  }[];
}

const load = (signal: AbortSignal) =>
  request<Analytics>(
    "/api/v1/admin/platform/analytics/",
    { signal }
  );

const groups = [
  ["accounts", "Platform accounts"],
  ["freelance", "Freelance"],
  ["learning", "Learning"],
  ["community", "Community"],
  ["support", "Customer support"],
] as const;

const names: Record<string, string> = {
  total: "Total",
  active: "Active accounts",
  inactive: "Inactive accounts",
  pending_signup: "Pending signup",
  registrations_30_days: "New accounts · 30 days",
  completed_profiles: "Completed profiles",
  issued_certificates: "Issued certificates",
};

function label(key: string) {
  return names[key] ||
    key.replace(/_/g, " ").replace(/^./, c => c.toUpperCase());
}

export function usePlatformAnalytics() {
  return useFinancialData(load, "platform-wide-analytics");
}

type AnalyticsState = ReturnType<typeof usePlatformAnalytics>;

export function PlatformMetrics({
  analytics,
}: {
  analytics: AnalyticsState;
}) {
  const [tab, setTab] = useState<
    typeof groups[number][0]
  >("accounts");

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Platform overview</h2>
          <p className="mt-1 text-xs text-gray-500">
            Live statistics across Allnova
          </p>
        </div>
        <button
          type="button"
          onClick={() => analytics.retry()}
          className="rounded-lg border px-3 py-2 text-xs text-purple-700"
        >
          Refresh
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {groups.map(([key, title]) => (
          <button
            type="button"
            key={key}
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
            className={`rounded-lg px-3 py-2 text-xs font-medium ${
              tab === key
                ? "bg-purple-100 text-purple-800"
                : "bg-gray-50 text-gray-600"
            }`}
          >
            {title}
          </button>
        ))}
      </div>

      {analytics.loading && (
        <p className="py-8 text-center text-sm text-gray-500">
          Loading platform statistics...
        </p>
      )}

      {analytics.error && (
        <p role="alert" className="py-8 text-center text-sm text-red-600">
          Platform statistics unavailable.
          Superuser access is required.
        </p>
      )}

      {analytics.data && !analytics.error && (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Object.entries(analytics.data[tab]).map(([key, value]) => (
              <div key={key} className="rounded-xl border border-gray-100 p-4">
                <p className="text-xs text-gray-500">{label(key)}</p>
                <p className="mt-2 text-2xl font-semibold text-[#160b21]">
                  {value.toLocaleString()}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-4 text-xs text-gray-400">
            Updated {new Date(
              analytics.data.generated_at
            ).toLocaleString()}.
            Profile categories may overlap.
          </p>
        </>
      )}
    </article>
  );
}

export function RegistrationChart({
  analytics,
}: {
  analytics: AnalyticsState;
}) {
  const data = analytics.data?.registration_trend ?? [];

  return (
    <article className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
      <div>
        <h2 className="font-semibold">Account Registration Growth</h2>
        <p className="mt-1 text-xs text-gray-500">
          New account records over the last 30 calendar days
        </p>
      </div>

      <p className="mt-4 text-2xl font-semibold text-[#160b21]">
        {analytics.data?.accounts.registrations_30_days?.toLocaleString() ?? "—"}
      </p>

      <div className="relative mt-4 h-56 min-w-0">
        {(analytics.loading || analytics.error) && (
          <p className="absolute inset-0 z-10 flex items-center justify-center text-xs text-gray-500">
            {analytics.loading
              ? "Loading registration history..."
              : "Registration history unavailable"}
          </p>
        )}

        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="registration-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8700D4" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#8700D4" stopOpacity={0.01} />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="#f1edf4"
              strokeDasharray="3 5"
              vertical={false}
            />

            <XAxis
              dataKey="date"
              tickFormatter={value => String(value).slice(5)}
              tick={{ fontSize: 10 }}
              minTickGap={25}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              allowDecimals={false}
              width={30}
              tick={{ fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip />

            <Area
              type="monotone"
              dataKey="registrations"
              name="New accounts"
              stroke="#8700D4"
              strokeWidth={2.5}
              fill="url(#registration-fill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-2 text-xs text-gray-500">
        {analytics.data?.timezone ?? "Server time zone"}.
        Registrations are not a measure of daily active users.
      </p>
    </article>
  );
}
