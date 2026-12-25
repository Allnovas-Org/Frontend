import { useState } from "react";
import {
  learningOverview,
  learningStudentRecord
} from "../data/liveLearningOverview";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BookOpen,
  BriefcaseBusiness,
  GraduationCap,
  TrendingUp,
  Users,
} from "lucide-react";
import { PreviewDialog } from "../components/PreviewDialog";
import { fetchAdminUsers } from "../../services/adminUsersApi";
import { fetchAdminClients } from "../../services/adminClientsApi";
import { adminLearningApi } from "../../services/adminLearningApi";
import { useFinancialData } from "../../services/useFinancialData";
import { studentRecord, companyRecord } from "../data/liveDirectories";
import { LiveNotice } from "../components/LiveNotice";
import { Avatar } from "../components/PeoplePreview";
import { RecruitersTable } from "../components/RecruitersTable";
import { loadHistory } from "../data/liveFinance";
import type { DashboardRevenuePeriod } from "../mocks/dashboard";
import type { Company } from "../mocks/recruiters";
import type { Student } from "../mocks/people";

const PURPLE = "#8700D4";
const chartTooltip = {
  border: "1px solid #e5e7eb",
  borderRadius: 10,
  boxShadow: "0 8px 24px rgba(34, 15, 49, .08)",
};

function StatCard({
  label,
  value,
  caption,
  Icon,
  iconClass,
  to,
}: {
  label: string;
  value: number | null;
  caption: string;
  Icon: typeof Users;
  iconClass: string;
  to: string;
}) {
  return (
    <Link
      to={to}
      className="block rounded-xl border border-gray-100 bg-white p-4 shadow-[0_3px_18px_rgba(27,14,39,0.04)] transition hover:border-purple-200 hover:shadow-sm sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-[#160b21]">{value === null ? "—" : value.toLocaleString()}</p>
        </div>
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
          <Icon size={20} />
        </span>
      </div>
      <p className="mt-4 flex items-center gap-1.5 text-xs text-gray-500">
        <TrendingUp size={14} className="text-teal-500" />
        {caption}
      </p>
    </Link>
  );
}

function currency(value: number) {
  return value.toLocaleString();
}

export default function Dashboard() {
  const learners = useFinancialData(signal=>learningOverview.students(1,signal), "dashboard-learners");
  const clients = useFinancialData(signal=>fetchAdminClients({search:"",page:1,signal}), "dashboard-clients");
  const students = (learners.data?.results ?? []).map(learningStudentRecord).slice(0,7);
  const companies = (clients.data?.results ?? []).filter(u=>u.client_type==="Company_Client").map(companyRecord);
  const [period, setPeriod] = useState<DashboardRevenuePeriod>("Month");
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [selectedLearner, setSelectedLearner] = useState<Student | null>(null);
  const history = useFinancialData(loadHistory, "dashboard-test-history");
  const data = (history.data ?? []).map(row=>({label:row.month,revenue:row.net/100}));

  const overview = useFinancialData(
    signal => learningOverview.statistics(signal),
    "dashboard-learning-overview"
  );

  const activeCourses =
    overview.data?.active_courses ?? null;

  const internshipApplications =
    overview.data?.internship_applications ?? null;

  const pathRows = overview.data?.learning_paths ?? [];

  const totalPathEnrollments = pathRows.reduce(
    (sum, row) => sum + row.count, 0
  );

  const colors = [
    "#8700D4", "#14B8A6", "#F59E0B",
    "#6366F1", "#EC4899", "#64748B"
  ];

  const paths = pathRows.map((row, index) => ({
    name: row.path__name,
    value: row.count,
    color: colors[index % colors.length],
    percentage: totalPathEnrollments
      ? row.count * 100 / totalPathEnrollments
      : 0,
  }));

  return (
    <section className="mx-auto w-full max-w-[1440px] space-y-6 text-[#160b21]">
      <LiveNotice {...learners} note="Learner account directory." />

      {overview.error && (
        <LiveNotice {...overview}
          note="Learning statistics." />
      )}
      {(history.loading || history.error) && <LiveNotice {...history} note="Test revenue history." />}
      {(clients.loading || clients.error) && <LiveNotice {...clients} note="Client accounts." />}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">Welcome back, Admin</h1>
          <p className="mt-1.5 text-sm text-gray-500">Here’s what’s happening on Allnova today.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/freelancers/add"
            className="inline-flex items-center gap-2 rounded-md bg-[#710DB1] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#5e0998]"
          >
            <Users size={16} /> Add Freelancer
          </Link>
          <Link
            to="/admin/post-project"
            className="inline-flex items-center gap-2 rounded-md border border-purple-300 bg-white px-4 py-2.5 text-sm font-medium text-purple-800 transition hover:bg-purple-50"
          >
            <BriefcaseBusiness size={16} /> Post Project
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total learners" value={overview.data?.total_learners ?? null} caption="Registered student profiles" Icon={GraduationCap} iconClass="bg-violet-50 text-violet-700" to="/admin/students" />
        <StatCard label="Active courses" value={activeCourses} caption="Published courses" Icon={BookOpen} iconClass="bg-pink-50 text-pink-600" to="/admin/courses" />
        <StatCard label="Internship applications" value={internshipApplications} caption="Total internship applications" Icon={BriefcaseBusiness} iconClass="bg-green-50 text-green-700" to="/admin/applications" />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <article className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Net Platform Revenue (Test)</h2>
              <p className="mt-1 text-xs text-gray-500">Verified course test revenue after collection fees · NGN</p>
            </div>
            <div className="flex items-center rounded-lg border border-gray-100 bg-gray-50 p-1" role="group" aria-label="Revenue chart period">
              {(["Day", "Week", "Month"] as const).map((value) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={period === value}
                  disabled={value !== "Month"}
                  onClick={() => setPeriod(value)}
                  className={`rounded-md px-2.5 py-1.5 text-xs transition sm:px-3 ${period === value ? "bg-white font-medium text-purple-800 shadow-sm" : "text-gray-500 hover:text-gray-800"}`}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>
          <div className="relative mt-5 h-56 min-w-0">
            {(history.loading || history.error || !data.length) && <p className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center text-xs text-gray-500">{history.loading?"Loading test revenue…":history.error?"Test revenue unavailable":"No test history"}</p>}
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
                <CartesianGrid stroke="#f1edf4" strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#77717d" }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#77717d" }} tickFormatter={(value: number) => value.toLocaleString()} width={48} />
                <Tooltip contentStyle={chartTooltip} formatter={(value) => currency(Number(value))} />
                <Line type="monotone" dataKey="revenue" name="Net test revenue" stroke={PURPLE} strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />

              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1 flex justify-center gap-5 text-xs text-gray-500">
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-purple-600" />Net test revenue</span>
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-emerald-300" />Expenses unavailable</span>
          </div>
        </article>

        <article className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
          <div>
            <h2 className="font-semibold">Total Profit</h2>
            <p className="mt-1 text-xs text-gray-500">Actual company profit unavailable · {period.toLowerCase()} view</p>
          </div>
          <div className="relative mt-5 h-56 min-w-0">
            <p className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center text-xs text-gray-500">Operating expenses and actual profit unavailable</p>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[]} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
                <defs>
                  <linearGradient id="dashboard-profit-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={PURPLE} stopOpacity={0.18} />
                    <stop offset="100%" stopColor={PURPLE} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#f1edf4" strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#77717d" }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#77717d" }} tickFormatter={(value: number) => value.toLocaleString()} width={48} />
                <Tooltip contentStyle={chartTooltip} formatter={(value) => currency(Number(value))} />
                <Area type="monotone" dataKey="profit" name="Profit" stroke={PURPLE} strokeWidth={2.5} fill="url(#dashboard-profit-fill)" activeDot={{ r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>

      <article className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
        <div>
          <h2 className="font-semibold">Learning Path Distribution</h2>
          <p className="mt-1 text-xs text-gray-500">Student enrollments by learning path</p>
        </div>
        {paths.length ? (
          <div className="grid items-center gap-3 md:grid-cols-[minmax(230px,1fr)_minmax(240px,0.85fr)]">
            <div className="mx-auto h-64 w-full max-w-[390px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={paths} dataKey="value" nameKey="name" innerRadius="52%" outerRadius="78%" paddingAngle={1} stroke="white" strokeWidth={2}>
                    {paths.map((path) => <Cell key={path.name} fill={path.color} />)}
                  </Pie>
                  <Tooltip contentStyle={chartTooltip} formatter={(value, _name, item) => [`${value} learners`, item.payload.name]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2 md:grid-cols-1">
              {paths.map((path) => (
                <li key={path.name} className="flex min-w-0 items-center justify-between gap-3 text-sm">
                  <span className="flex min-w-0 items-center gap-2">
                    <i aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: path.color }} />
                    <span className="truncate">{path.name}</span>
                  </span>
                  <span className="shrink-0 text-xs text-gray-500">{path.value} · {path.percentage.toFixed(1)}%</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="py-12 text-center text-sm text-gray-500">{overview.loading ? "Loading learning paths…" : overview.error || overview.data?.learning_paths == null ? "Learning path statistics unavailable." : "No learning path enrollments yet."}</p>
        )}
      </article>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
          <div>
            <h2 className="font-semibold">Recent Learners</h2>
            <p className="mt-1 text-xs text-gray-500">Latest student accounts</p>
          </div>
          <Link to="/admin/students" className="text-sm font-medium text-purple-700 hover:underline">View All</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[690px] text-left text-sm">
            <thead className="bg-[#fbf6ff] text-xs text-gray-600">
              <tr>{["Learner", "Learning Path", "Progress", "Status", "Action"].map((label) => <th key={label} scope="col" className="px-4 py-3 font-medium">{label}</th>)}</tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5"><Avatar name={student.name} /><span className="font-medium">{student.name}</span></div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{student.path}</td>
                  <td className="px-4 py-3">
                    {student.progress === null ? "—" : <div className="flex items-center gap-2">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-gray-200" role="progressbar" aria-label={`${student.name} learning progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={student.progress ?? undefined}>
                        <div className={`h-full rounded-full ${(student.progress ?? 0) < 30 ? "bg-rose-500" : "bg-amber-400"}`} style={{ width: `${student.progress ?? 0}%` }} />
                      </div>
                      <span className="whitespace-nowrap text-xs text-gray-600">{student.progress}%</span>
                    </div>}
                  </td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2 py-1 text-xs ${student.status === "Active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>• {student.status}</span></td>
                  <td className="px-4 py-3"><button type="button" onClick={() => setSelectedLearner(student)} className="text-xs font-medium text-purple-700 hover:underline">View</button></td>
                </tr>
              ))}
              {!learners.loading && !learners.error && !students.length && <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-500">No learners to display.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
          <div>
            <h2 className="font-semibold">Recruiters &amp; Companies</h2>
            <p className="mt-1 text-xs text-gray-500">Manage platform hiring partners</p>
          </div>
          <Link to="/admin/recruiters-companies" className="text-sm font-medium text-purple-700 hover:underline">View All</Link>
        </div>
        {clients.data && <RecruitersTable rows={companies.slice(0, 7)} onSelect={setSelectedCompany} />}
      </section>

      {selectedCompany && (
        <PreviewDialog title="Company details" onClose={() => setSelectedCompany(null)}>
          <div className="mb-5 flex items-center gap-3">
            <Avatar name={selectedCompany.name} />
            <div><h3 className="font-semibold">{selectedCompany.name}</h3><p className="text-xs text-gray-500">{selectedCompany.email}</p></div>
          </div>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div><dt className="text-xs text-gray-500">Recruiter</dt><dd className="mt-1">{selectedCompany.recruiter}</dd></div>
            <div><dt className="text-xs text-gray-500">Recruiter email</dt><dd className="mt-1 break-all">{selectedCompany.recruiterEmail}</dd></div>
            <div><dt className="text-xs text-gray-500">Opportunities</dt><dd className="mt-1">{selectedCompany.roles === null ? "—" : `${selectedCompany.roles} roles`}</dd></div>
            <div><dt className="text-xs text-gray-500">Performance</dt><dd className="mt-1">{selectedCompany.performance === null ? "—" : `${selectedCompany.performance}%`}</dd></div>
            <div className="col-span-2"><dt className="text-xs text-gray-500">Associated skills</dt><dd className="mt-1">{selectedCompany.skills.join(", ") || "—"}</dd></div>
          </dl>
          <button type="button" onClick={() => setSelectedCompany(null)} className="mt-6 w-full rounded-md bg-[#710DB1] px-4 py-2 text-white">Close</button>
        </PreviewDialog>
      )}
      {selectedLearner && (
        <PreviewDialog title="Learner details" onClose={() => setSelectedLearner(null)}>
          <div className="flex items-center gap-3">
            <Avatar name={selectedLearner.name} />
            <div><h3 className="font-semibold">{selectedLearner.name}</h3><p className="text-xs text-gray-500">{selectedLearner.email}</p></div>
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
            <div><dt className="text-xs text-gray-500">Learning path</dt><dd className="mt-1">{selectedLearner.path}</dd></div>
            <div><dt className="text-xs text-gray-500">Status</dt><dd className="mt-1">{selectedLearner.status}</dd></div>
            <div><dt className="text-xs text-gray-500">Progress</dt><dd className="mt-1">{selectedLearner.progress === null ? "—" : `${selectedLearner.progress}%`}</dd></div>
            <div><dt className="text-xs text-gray-500">Joined</dt><dd className="mt-1">{selectedLearner.joined}</dd></div>
          </dl>
          <Link to="/admin/students" onClick={() => setSelectedLearner(null)} className="mt-6 block rounded-md bg-[#710DB1] px-4 py-2 text-center text-sm text-white">Open Learners</Link>
        </PreviewDialog>
      )}
    </section>
  );
}
