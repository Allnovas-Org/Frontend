import { AllnovaSignatureArrow as ArrowRight } from "../../../../shared/ui/AllnovaArrows";
import AllnovaPremiumSelect from "../../../../shared/ui/PremiumSelect";
import { useEffect, useState } from "react";
import { ArrowLeft, BriefcaseBusiness, Building2, CalendarDays, CheckCircle2, ClipboardCheck, Clock3, GraduationCap, RefreshCw, ShieldCheck, Users, XCircle } from "lucide-react";

import { adminInternshipApi } from "../services/adminLearningApi";

interface Internship {
  id: string;
  title: string;
  company_name: string;
  category: string;
  description?: string;
  responsibilities?: string;
  requirements?: string;
  required_skills: string[];
  location: string;
  work_mode: string;
  compensation_type: string;
  stipend_min: string | null;
  stipend_max: string | null;
  currency: string;
  duration_weeks: number;
  weekly_hours: number;
  openings: number;
  deadline: string;
  status: string;
  status_label: string;
  review_feedback: string;
  application_count: number;
  created_at: string;
  published_at: string | null;
}

type ReviewAction = "approve" | "reject" | "close";

const filters = [
  ["pending", "Pending review"],
  ["published", "Published"],
  ["rejected", "Rejected"],
  ["closed", "Closed"],
  ["draft", "Drafts"],
  ["", "All internships"],
];

const statusColors: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  published: "bg-emerald-50 text-emerald-700",
  rejected: "bg-rose-50 text-rose-700",
  closed: "bg-slate-100 text-slate-600",
  draft: "bg-purple-50 text-purple-700",
};

const errorMessage = (error: unknown) =>
  error instanceof Error
    ? error.message
    : "The request could not be completed.";

const dateLabel = (value: string) =>
  new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function compensation(item: Internship) {
  if (item.compensation_type === "unpaid") return "Unpaid";
  if (item.compensation_type === "negotiable") return "Negotiable";

  if (item.stipend_min === null) return "Paid";

  const format = (value: string) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: item.currency,
      maximumFractionDigits: 2,
    }).format(Number(value));

  return item.stipend_max && item.stipend_max !== item.stipend_min
    ? `${format(item.stipend_min)} – ${format(item.stipend_max)}`
    : format(item.stipend_min);
}

function Status({ item }: { item: Internship }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusColors[item.status] ?? "bg-gray-100 text-gray-600"}`}>
      {item.status_label || item.status}
    </span>
  );
}

export default function InternshipManagement() {
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [listings, setListings] = useState<Internship[]>([]);
  const [count, setCount] = useState(0);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Internship | null>(null);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [detailError, setDetailError] = useState("");
  const [notice, setNotice] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all(
      ["pending", "published", "rejected", "closed"].map(
        async key => {
          const data = await adminInternshipApi.list(
            key, 1, controller.signal,
          );

          return [key, data.count] as const;
        }
      )
    ).then(values => {
      if (!controller.signal.aborted) {
        setCounts(Object.fromEntries(values));
      }
    }).catch(() => {
      if (!controller.signal.aborted) setCounts({});
    });

    return () => controller.abort();
  }, [refresh]);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    adminInternshipApi.list(status, page, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setListings(data.results);
          setCount(data.count);
        }
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setError(errorMessage(error));
          setListings([]);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [status, page, refresh]);

  useEffect(() => {
    if (!selectedId) return;

    const controller = new AbortController();

    setSelected(null);
    setDetailLoading(true);
    setDetailError("");
    setFeedback("");

    adminInternshipApi.detail(selectedId, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) setSelected(data);
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setDetailError(errorMessage(error));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setDetailLoading(false);
      });

    return () => controller.abort();
  }, [selectedId]);

  async function review(action: ReviewAction) {
    if (!selected || busy) return;

    if (action !== "approve" && !feedback.trim()) {
      setDetailError("Please provide a reason for this decision.");
      return;
    }

    if (!window.confirm(
      `${action.charAt(0).toUpperCase() + action.slice(1)} this internship?`
    )) return;

    setBusy(true);
    setDetailError("");
    setNotice("");

    try {
      await adminInternshipApi.review(
        selected.id, action, feedback.trim(),
      );

      setNotice(
        action === "approve"
          ? "Internship approved and published."
          : action === "reject"
            ? "Internship rejected. Feedback saved."
            : "Internship closed to new applications."
      );

      setSelected(null);
      setSelectedId(null);
      setFeedback("");
      setPage(1);
      setRefresh(value => value + 1);
    } catch (error) {
      setDetailError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  const statistics = [
    { key: "pending", label: "Awaiting approval", icon: Clock3, color: "bg-amber-50 text-amber-700" },
    { key: "published", label: "Published internships", icon: CheckCircle2, color: "bg-emerald-50 text-emerald-700" },
    { key: "rejected", label: "Rejected listings", icon: XCircle, color: "bg-rose-50 text-rose-700" },
    { key: "closed", label: "Closed internships", icon: BriefcaseBusiness, color: "bg-purple-50 text-purple-700" },
  ];

  const primary = "inline-flex items-center justify-center gap-2 rounded-lg bg-[#7800b3] px-4 py-3 text-sm font-semibold text-white hover:bg-purple-800 disabled:opacity-50";

  const secondary = "inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50";

  return (
    <div className="mx-auto max-w-[1500px] space-y-6 p-4 sm:p-6">

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-widest text-purple-700">
            LEARNING ADMINISTRATION
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
            Internship Management
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Review employer opportunities and maintain recruitment quality.
          </p>
        </div>

        <button
          className={secondary}
          disabled={loading || busy}
          onClick={() => setRefresh(value => value + 1)}
        >
          <RefreshCw size={16}/> Refresh
        </button>
      </header>

      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#290740] via-[#580880] to-[#8b20bd] p-7 text-white sm:p-9">
        <div className="relative z-10 max-w-xl">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-widest text-purple-200">
            <ShieldCheck size={17}/> OPPORTUNITY QUALITY CONTROL
          </div>
          <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
            Better opportunities. Stronger careers.
          </h2>
          <p className="mt-3 text-sm leading-7 text-purple-100">
            Ensure internships provide clear requirements,
            appropriate working conditions and meaningful
            learning experiences before publication.
          </p>
        </div>
        <GraduationCap className="absolute -right-4 -bottom-10 opacity-15" size={230}/>
      </section>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {statistics.map(item => (
          <button
            key={item.key}
            disabled={busy}
            className="rounded-xl border border-gray-100 bg-white p-5 text-left shadow-sm transition hover:border-purple-300"
            onClick={() => {
              setSelectedId(null);
              setSelected(null);
              setStatus(item.key);
              setPage(1);
            }}
          >
            <div className={`mb-4 inline-flex rounded-xl p-3 ${item.color}`}>
              <item.icon size={21}/>
            </div>
            <p className="text-xs text-gray-500">{item.label}</p>
            <strong className="mt-2 block text-3xl font-bold text-gray-900">
              {counts[item.key] ?? "—"}
            </strong>
          </button>
        ))}
      </section>

      {notice && (
        <div role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      {selectedId ? (
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
          <button
            className={secondary}
            disabled={busy}
            onClick={() => {
              setSelectedId(null);
              setSelected(null);
              setDetailError("");
            }}
          >
            <ArrowLeft size={16}/> Back to internships
          </button>

          {detailLoading && <p className="py-10 text-sm text-gray-500">Loading internship details…</p>}

          {detailError && (
            <div role="alert" className="mt-4 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
              {detailError}
            </div>
          )}

          {selected && (
            <div className="mt-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-purple-50 p-4 text-purple-700">
                    <Building2 size={28}/>
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{selected.title}</h2>
                    <p className="mt-1 text-sm text-gray-500">{selected.company_name}</p>
                  </div>
                </div>
                <Status item={selected}/>
              </div>

              <div className="grid grid-cols-2 gap-4 rounded-xl bg-gray-50 p-5 lg:grid-cols-4">
                {[
                  ["Category", selected.category],
                  ["Location", selected.location],
                  ["Work mode", selected.work_mode],
                  ["Compensation", compensation(selected)],
                  ["Duration", `${selected.duration_weeks} weeks`],
                  ["Weekly hours", `${selected.weekly_hours} hours`],
                  ["Available positions", selected.openings],
                  ["Deadline", dateLabel(selected.deadline)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-xs text-gray-500">{label}</p>
                    <p className="mt-2 break-words text-sm font-semibold capitalize text-gray-900">{value}</p>
                  </div>
                ))}
              </div>

              {[
                ["Internship description", selected.description],
                ["Responsibilities", selected.responsibilities],
                ["Requirements", selected.requirements],
              ].map(([label, value]) => (
                <section key={label}>
                  <h3 className="font-semibold text-gray-900">{label}</h3>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-gray-600">
                    {value || "Not provided."}
                  </p>
                </section>
              ))}

              <section>
                <h3 className="font-semibold text-gray-900">Required skills</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selected.required_skills.map(skill => (
                    <span key={skill} className="rounded-lg bg-purple-50 px-3 py-2 text-xs text-purple-800">
                      {skill}
                    </span>
                  ))}
                </div>
              </section>

              <section className="rounded-xl border border-gray-200 p-5">
                <h3 className="font-semibold text-gray-900">Recruitment information</h3>
                <p className="mt-3 text-sm text-gray-600">
                  Created: {dateLabel(selected.created_at)}
                </p>
                <p className="mt-2 text-sm text-gray-600">
                  Applications received: {selected.application_count}
                </p>
                {selected.published_at && (
                  <p className="mt-2 text-sm text-gray-600">
                    Published: {dateLabel(selected.published_at)}
                  </p>
                )}
              </section>

              {selected.review_feedback && (
                <section className="rounded-xl bg-amber-50 p-5">
                  <h3 className="font-semibold text-amber-900">Previous review feedback</h3>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-amber-800">
                    {selected.review_feedback}
                  </p>
                </section>
              )}

              {["pending", "published"].includes(selected.status) && (
                <section className="space-y-4 rounded-xl border border-purple-100 bg-purple-50/40 p-5">
                  <h3 className="flex items-center gap-2 font-semibold text-gray-900">
                    <ClipboardCheck size={19}/> Moderation decision
                  </h3>
                  <p className="text-sm leading-6 text-gray-600">
                    Check employer eligibility, role clarity,
                    compensation terms, working hours and
                    application requirements before approving.
                  </p>
                  <label className="block text-sm font-medium text-gray-700">
                    Review feedback
                    <textarea
                      className="mt-2 w-full rounded-xl border border-gray-200 bg-white p-4 text-sm"
                      rows={5}
                      maxLength={2000}
                      value={feedback}
                      disabled={busy}
                      onChange={event => setFeedback(event.target.value)}
                      placeholder="Explain your decision. Feedback is required when rejecting or closing an internship."
                    />
                  </label>
                  <div className="text-right text-xs text-gray-500">
                    {feedback.length}/2000
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {selected.status === "pending" && <>
                      <button className={primary} disabled={busy} onClick={() => review("approve")}>
                        <CheckCircle2 size={17}/> Approve and publish
                      </button>
                      <button className={secondary} disabled={busy || !feedback.trim()} onClick={() => review("reject")}>
                        <XCircle size={17}/> Reject internship
                      </button>
                    </>}
                    {selected.status === "published" && (
                      <button className={secondary} disabled={busy || !feedback.trim()} onClick={() => review("close")}>
                        Close internship
                      </button>
                    )}
                  </div>
                  {busy && <p role="status" className="text-sm text-purple-700">Saving decision…</p>}
                </section>
              )}
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Internship review queue</h2>
              <p className="mt-1 text-sm text-gray-500">{count} matching listings</p>
            </div>
            <AllnovaPremiumSelect
              aria-label="Filter internship status"
              className="rounded-lg border border-gray-200 bg-white p-3 text-sm"
              value={status}
              onChange={event => {
                setStatus(event.target.value);
                setPage(1);
              }}
            >
              {filters.map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </AllnovaPremiumSelect>
          </div>

          {error && (
            <div role="alert" className="mt-4 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
              {error}
              <button className="ml-3 font-semibold underline" onClick={() => setRefresh(value => value + 1)}>Retry</button>
            </div>
          )}

          {loading ? (
            <div aria-busy="true" className="mt-6 space-y-3">
              {[1, 2, 3].map(value => (
                <div key={value} className="h-24 animate-pulse rounded-xl bg-gray-100 motion-reduce:animate-none"/>
              ))}
            </div>
          ) : !error && listings.length === 0 ? (
            <div className="my-6 flex flex-col items-center rounded-xl border border-dashed border-gray-200 py-16 text-center">
              <ClipboardCheck size={44} className="text-purple-500"/>
              <h3 className="mt-5 font-semibold text-gray-900">No internships in this queue</h3>
              <p className="mt-2 max-w-sm px-4 text-sm text-gray-500">
                Employer submissions will appear here when they are available for review.
              </p>
            </div>
          ) : !error && (
            <div className="mt-6 space-y-3">
              {listings.map(item => (
                <article key={item.id} className="flex flex-wrap items-center gap-4 rounded-xl border border-gray-100 p-4 transition hover:border-purple-200">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-50 font-bold text-purple-700">
                    {item.company_name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-[180px] flex-1">
                    <h3 className="break-words font-semibold text-gray-900">{item.title}</h3>
                    <p className="mt-1 text-xs text-gray-500">{item.company_name} · {item.category}</p>
                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays size={14}/>{dateLabel(item.deadline)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users size={14}/>{item.openings} positions
                      </span>
                      <span>{compensation(item)}</span>
                    </div>
                  </div>
                  <Status item={item}/>
                  <button className={secondary} onClick={() => setSelectedId(item.id)}>
                    Review details <ArrowRight size={15}/>
                  </button>
                </article>
              ))}
            </div>
          )}

          {!loading && !error && count > 20 && (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
              <button className={secondary} disabled={page === 1} onClick={() => setPage(value => value - 1)}>Previous</button>
              <span className="text-sm text-gray-500">Page {page} of {Math.ceil(count / 20)}</span>
              <button className={secondary} disabled={page * 20 >= count} onClick={() => setPage(value => value + 1)}>Next</button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
