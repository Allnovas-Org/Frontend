import { AllnovaSignatureArrow as ArrowUpRight } from "../../../../../shared/ui/AllnovaArrows";
import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import { useEffect, useState } from "react";
import { Users, MessageSquare, Flag, ShieldCheck, Search, RefreshCw, ChevronLeft, ChevronRight, X, Eye, CheckCircle2, Layers, Clock, Inbox, AlertCircle } from "lucide-react";
import { request } from "../data/liveAccount";

const sections = {
  Freelance: [
    ["freelance-posts", "Posts"],
    ["freelance-comments", "Comments"],
    ["freelance-reports", "Reports"],
    ["freelance-groups", "Groups"],
    ["freelance-memberships", "Memberships"],
    ["freelance-audit", "Moderation history"],
    ["group-audit", "Group activity"],
  ],
  Learning: [
    ["learning-posts", "Posts"],
    ["learning-comments", "Comments"],
    ["learning-reports", "Reports"],
    ["learning-events", "Events"],
    ["event-registrations", "Registrations"],
    ["mentor-offerings", "Mentors"],
    ["mentorship-requests", "Mentorship requests"],
    ["mentorship-activities", "Workspace activity"],
    ["learning-opportunities", "Opportunities"],
    ["learning-audit", "Moderation history"],
    ["network-audit", "Network moderation"],
  ],
} as const;

type Platform = keyof typeof sections;

type Entry = Record<string, unknown> & {
  id: string;
  title: string;
  actions?: string[];
};

type Page = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Entry[];
  filters?: {
    statuses: string[];
    categories: { value: string; label: string }[];
  };
};

const BASE = "/api/v1/admin/community/";

const NETWORK_AUDIT =
  "/api/v1/admin/network-moderation-history/";

const searchableKinds = [
  "freelance-posts", "freelance-comments",
  "freelance-groups", "freelance-reports",
  "learning-posts", "learning-comments",
  "learning-reports", "learning-audit",
  "learning-events", "mentor-offerings",
  "learning-opportunities", "network-audit",
];

function display(value: unknown): string {
  if (value === null || value === undefined || value === "")
    return "Not available";

  if (typeof value === "boolean")
    return value ? "Yes" : "No";

  if (typeof value === "string" || typeof value === "number")
    return String(value);

  return "Structured record";
}

function readableDate(value: unknown): string {
  if (!value) return "Date unavailable";

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime()))
    return display(value);

  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function humanize(value: unknown): string {
  const text = display(value).replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function titleOf(item: Entry): string {
  return humanize(
    item.Title || item.Name || item.Headline ||
    item.Organization || item.Body || item.Action ||
    item.Reason || item.Kind || "Community record"
  );
}

function statusOf(item: Entry): string {
  if (item.Cancelled === true) return "Cancelled";
  if (item.Hidden === true) return "Hidden";
  if (item.Active === false) return "Inactive";
  if (item.Status) return humanize(item.Status);
  if (item.Available === false) return "Unavailable";
  if (item.Hidden === false) return "Visible";
  if (item.Active === true) return "Active";
  if (item.actions?.includes("restore")) return "Hidden";
  if (item.actions?.includes("hide")) return "Visible";
  return "Recorded";
}

function Status({ item }: { item: Entry }) {
  const status = statusOf(item);

  const style = ["Visible", "Active", "Resolved", "Accepted", "Completed"]
    .includes(status)
    ? "bg-emerald-50 text-emerald-700"
    : ["Hidden", "Inactive", "Cancelled", "Dismissed"]
      .includes(status)
    ? "bg-rose-50 text-rose-700"
    : ["Open", "Pending"].includes(status)
    ? "bg-amber-50 text-amber-700"
    : "bg-slate-100 text-slate-600";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${style}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export default function CommunityManagement() {
  const [platform, setPlatform] = useState<Platform>("Freelance");
  const [kind, setKind] = useState("freelance-posts");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState<Page | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<Entry | null>(null);
  const [checked, setChecked] = useState<string[]>([]);
  const [filter, setFilter] = useState("All");
  const [category, setCategory] = useState("");
  const [filterOptions, setFilterOptions] = useState<Page["filters"]>();
  const [decision, setDecision] = useState<{
    action: string;
    ids: string[];
  } | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const requiresReason = [
    "learning-events", "mentor-offerings",
  ].includes(kind) || (
    ["freelance-posts", "learning-posts"].includes(kind) &&
    ["pin", "unpin", "lock", "unlock"].includes(decision?.action || "")
  );
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const prefix = platform.toLowerCase();

  const label = sections[platform].find(
    ([key]) => key === kind
  )?.[1] || "Records";

  const searchable = searchableKinds.includes(kind);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(query.trim());
    }, 300);

    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const controller = new AbortController();

    setCounts({});

    const keys = [
      `${prefix}-posts`,
      `${prefix}-comments`,
      `${prefix}-reports`,
      `${prefix}-audit`,
    ];

    void Promise.allSettled(
      keys.map(async key => {
        const result = await request<Page>(
          `${BASE}${key}/?page=1`,
          { signal: controller.signal }
        );

        if (
          !controller.signal.aborted &&
          Number.isSafeInteger(result.count)
        ) {
          setCounts(old => ({ ...old, [key]: result.count }));
        }
      })
    );

    return () => controller.abort();
  }, [prefix, revision]);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setData(null);
    setSelected(null);
    setChecked([]);
    setError("");

    const params = new URLSearchParams({
      page: String(page),
    });

    if (searchable && search)
      params.set("search", search);

    if (filter !== "All")
      params.set("status", filter.toLowerCase());

    if (category)
      params.set("category", category);

    request<Page>(
      kind === "network-audit"
        ? `${NETWORK_AUDIT}?${params}`
        : `${BASE}${kind}/?${params}`,
      { signal: controller.signal }
    ).then(result => {
      if (controller.signal.aborted) return;

      if (
        !Array.isArray(result.results) ||
        !Number.isSafeInteger(result.count)
      ) throw new Error("Invalid response");

      setData(result);
      setFilterOptions(result.filters);
    }).catch(() => {
      if (!controller.signal.aborted)
        setError("Unable to load records. Check your permissions or refresh.");
    }).finally(() => {
      if (!controller.signal.aborted)
        setLoading(false);
    });

    return () => controller.abort();
  }, [kind, page, search, searchable, revision, filter, category]);

  useEffect(() => {
    function close(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) {
        setSelected(null);
        setDecision(null);
      }
    }

    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [busy]);

  function reset(nextKind: string) {
    setKind(nextKind);
    setQuery("");
    setSearch("");
    setPage(1);
    setFilter("All");
    setCategory("");
    setFilterOptions(undefined);
    setSelected(null);
    setChecked([]);
    setDecision(null);
    setNotice("");
    setError("");
  }

  useEffect(() => {
    setReason("");
  }, [decision]);

  const records = data?.results || [];

  const visible = records.filter(item =>
    !!filterOptions || filter === "All" || statusOf(item) === filter
  );

  const statuses = filterOptions?.statuses.map(humanize)
    || Array.from(new Set(records.map(statusOf)));

  const selectedRecords = records.filter(
    item => checked.includes(item.id)
  );

  const bulkActions = selectedRecords.length
    ? (selectedRecords[0].actions || []).filter(action =>
        selectedRecords.every(item => item.actions?.includes(action))
      )
    : [];

  async function submitDecision() {
    if (!decision || busy) return;
    if (requiresReason && !reason.trim()) return;

    setBusy(true);
    setError("");
    setNotice("");

    let succeeded = 0;
    const failed: string[] = [];

    try {
      for (const id of decision.ids) {
        try {
          await request(
            `${BASE}${kind}/${encodeURIComponent(id)}/decision/`,
            {
              method: "POST",
              body: JSON.stringify({
                action: decision.action,
                ...(requiresReason
                  ? { reason: reason.trim() }
                  : {}),
              }),
            }
          );
          succeeded++;
        } catch {
          failed.push(id);
        }
      }
    } finally {
      setBusy(false);
      setReason("");
      setDecision(null);
      setSelected(null);
      setChecked([]);
      setRevision(value => value + 1);

      setNotice(
        `${succeeded} of ${decision.ids.length} moderation actions confirmed. ` +
        (failed.length
          ? `${failed.length} could not be confirmed. Review refreshed records before retrying.`
          : "Changes saved successfully.")
      );
    }
  }

  const metrics = [
    {
      name: "Community posts",
      key: `${prefix}-posts`,
      icon: Layers,
      color: "bg-purple-50 text-purple-700",
    },
    {
      name: "Comments",
      key: `${prefix}-comments`,
      icon: MessageSquare,
      color: "bg-blue-50 text-blue-700",
    },
    {
      name: "Total reports",
      key: `${prefix}-reports`,
      icon: Flag,
      color: "bg-amber-50 text-amber-700",
    },
    {
      name: "Moderation actions",
      key: `${prefix}-audit`,
      icon: ShieldCheck,
      color: "bg-emerald-50 text-emerald-700",
    },
  ];

  return (
    <div className="space-y-6 pb-8 text-slate-900">

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#21072f] via-[#46076c] to-[#800ac2] p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border-[45px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-32 right-20 h-72 w-72 rounded-full border-[35px] border-white/5" />

        <div className="relative flex flex-wrap items-start justify-between gap-5">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium">
              <ShieldCheck size={15} />
              Trust &amp; Safety
            </div>

            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Community Control Centre
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-purple-100">
              Monitor conversations, review reports and maintain
              safe, productive communities across Allnova.
            </p>
          </div>

          <div className="rounded-2xl border border-white/20 bg-white/10 p-4">
            <Users size={34} />
          </div>
        </div>

        <div className="relative mt-7 inline-flex flex-wrap gap-1 rounded-xl bg-black/20 p-1.5">
          {(["Freelance", "Learning"] as Platform[]).map(item => (
            <button
              key={item}
              disabled={busy}
              onClick={() => {
                setPlatform(item);
                reset(sections[item][0][0]);
              }}
              className={`rounded-lg px-5 py-2.5 text-sm font-medium transition ${
                platform === item
                  ? "bg-white text-purple-900 shadow-sm"
                  : "text-purple-100 hover:bg-white/10"
              }`}
            >
              {item} Community
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(metric => (
          <button
            key={metric.key}
            disabled={busy}
            onClick={() => reset(metric.key)}
            className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div className={`rounded-xl p-3 ${metric.color}`}>
                <metric.icon size={21} />
              </div>
              <ArrowUpRight size={17} className="text-slate-400" />
            </div>

            <p className="mt-5 text-sm text-slate-500">
              {metric.name}
            </p>

            <p className="mt-1 text-3xl font-semibold tracking-tight">
              {counts[metric.key]?.toLocaleString() ?? "—"}
            </p>

            <p className="mt-2 text-xs text-slate-400">
              {platform} community
            </p>
          </button>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">
                Community workspace
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Review and manage {platform.toLowerCase()} activity.
              </p>
            </div>

            <button
              disabled={busy || loading}
              onClick={() => {
                setNotice("");
                setRevision(value => value + 1);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          <nav className="mt-5 flex gap-5 overflow-x-auto">
            {sections[platform].map(([key, name]) => (
              <button
                key={key}
                disabled={busy}
                onClick={() => reset(key)}
                className={`shrink-0 border-b-2 px-1 pb-3 text-sm font-medium transition ${
                  kind === key
                    ? "border-purple-700 text-purple-700"
                    : "border-transparent text-slate-500 hover:text-purple-700"
                }`}
              >
                {name}
              </button>
            ))}
          </nav>
        </div>

        <div className="space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-semibold">{label}</h4>
              <p className="mt-1 text-xs text-slate-500">
                {data ? `${data.count} matching records` : "Community records"}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {searchable && (
                <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
                  <Search size={16} className="text-slate-400" />
                  <input
                    value={query}
                    disabled={busy}
                    maxLength={200}
                    aria-label={`Search ${label}`}
                    placeholder={`Search ${label.toLowerCase()}...`}
                    onChange={event => {
                      setQuery(event.target.value);
                      setPage(1);
                      setSelected(null);
                      setChecked([]);
                    }}
                    className="w-40 bg-transparent py-2.5 text-sm outline-none sm:w-56"
                  />
                </label>
              )}

              <AllnovaPremiumSelect
                aria-label="Filter community records by status"
                disabled={busy}
                value={filter}
                onChange={event => {
                  setFilter(event.target.value);
                  setPage(1);
                  setSelected(null);
                  setChecked([]);
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
              >
                <option value="All">All statuses</option>
                {statuses.map(status => (
                  <option key={status}>{status}</option>
                ))}
              </AllnovaPremiumSelect>

              {!!filterOptions?.categories.length && (
                <AllnovaPremiumSelect
                  aria-label="Filter by category"
                  disabled={busy}
                  value={category}
                  onChange={event => {
                    setCategory(event.target.value);
                    setPage(1);
                    setSelected(null);
                    setChecked([]);
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
                >
                  <option value="">All categories</option>
                  {filterOptions.categories.map(item => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </AllnovaPremiumSelect>
              )}
            </div>
          </div>

          {filter !== "All" && (
            <p className="text-xs text-slate-500">
              {filterOptions
                ? "Filtering across the entire community directory."
                : "Filtering the current page."}
            </p>
          )}

          {notice && (
            <div role="status" className="flex items-start gap-3 rounded-xl border border-purple-100 bg-purple-50 p-4 text-sm text-purple-800">
              <CheckCircle2 size={19} className="shrink-0" />
              <span className="flex-1">{notice}</span>
              <button onClick={() => setNotice("")} aria-label="Dismiss notice">
                <X size={16} />
              </button>
            </div>
          )}

          {error && (
            <div role="alert" className="flex gap-3 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {checked.length > 0 && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-purple-100 bg-purple-50 p-3">
              <span className="text-sm font-medium text-purple-800">
                {checked.length} selected
              </span>

              {bulkActions.map(action => (
                <button
                  key={action}
                  disabled={busy}
                  onClick={() => setDecision({ action, ids: checked })}
                  className="rounded-lg bg-purple-700 px-4 py-2 text-xs font-medium capitalize text-white"
                >
                  {action} selected
                </button>
              ))}

              {!bulkActions.length && (
                <span className="text-xs text-slate-500">
                  No common moderation action available.
                </span>
              )}

              <button
                disabled={busy}
                onClick={() => setChecked([])}
                className="ml-auto text-xs text-purple-700"
              >
                Clear selection
              </button>
            </div>
          )}

          {loading && (
            <div role="status" aria-label="Loading community records" className="space-y-3">
              {[1, 2, 3, 4].map(item => (
                <div key={item} className="animate-pulse rounded-xl border border-slate-100 p-5">
                  <div className="h-4 w-1/3 rounded bg-slate-100" />
                  <div className="mt-4 h-3 w-3/4 rounded bg-slate-100" />
                  <div className="mt-3 h-3 w-1/4 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          )}

          {!loading && data && visible.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-200 px-5 py-14 text-center">
              <div className="mx-auto mb-4 w-fit rounded-2xl bg-purple-50 p-4 text-purple-600">
                <Inbox size={28} />
              </div>
              <h4 className="font-semibold">No matching records</h4>
              <p className="mt-2 text-sm text-slate-500">
                Try another search or explore a different community section.
              </p>
            </div>
          )}

          {!loading && visible.length > 0 && (
            <div className="space-y-3">
              <label className="flex items-center gap-2 px-2 text-xs text-slate-500">
                <input
                  type="checkbox"
                  disabled={busy}
                  checked={visible.every(item => checked.includes(item.id))}
                  onChange={event =>
                    setChecked(event.target.checked ? visible.map(item => item.id) : [])
                  }
                  className="accent-purple-700"
                />
                Select all on this page
              </label>

              {visible.map(item => (
                <article
                  key={item.id}
                  className={`rounded-2xl border p-4 transition sm:p-5 ${
                    checked.includes(item.id)
                      ? "border-purple-300 bg-purple-50/30"
                      : "border-slate-200 hover:border-purple-200"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      aria-label={`Select ${titleOf(item)}`}
                      disabled={busy}
                      checked={checked.includes(item.id)}
                      onChange={event => setChecked(old =>
                        event.target.checked
                          ? [...old, item.id]
                          : old.filter(id => id !== item.id)
                      )}
                      className="mt-3 accent-purple-700"
                    />

                    <div className="hidden shrink-0 rounded-xl bg-purple-50 p-3 text-purple-700 sm:block">
                      {kind.includes("report")
                        ? <Flag size={20} />
                        : kind.includes("audit")
                        ? <ShieldCheck size={20} />
                        : <MessageSquare size={20} />}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-purple-700">
                          {humanize(item.Category || label)}
                        </span>
                        <Status item={item} />
                        {item.Pinned === true && <span className="text-xs font-medium text-purple-700">Pinned</span>}
                        {item.Locked === true && <span className="text-xs font-medium text-amber-700">Locked</span>}
                      </div>

                      <button
                        disabled={busy}
                        onClick={() => setSelected(item)}
                        className="mt-2 block max-w-full break-words text-left text-sm font-semibold hover:text-purple-700"
                      >
                        {titleOf(item)}
                      </button>

                      {!!(item.Body || item.Description || item.Reason) && (
                        <p className="mt-2 line-clamp-2 break-words text-sm leading-6 text-slate-500">
                          {display(item.Body || item.Description || item.Reason)}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock size={13} />
                          {readableDate(item["Created at"])}
                        </span>
                        {!!(item["Author name"] || item["Reporter name"]) && (
                          <span className="font-medium text-slate-700">
                            {item["Reporter name"] ? "Reported by " : "By "}
                            {display(item["Author name"] || item["Reporter name"])}
                          </span>
                        )}
                      </div>

                      {!!item["Reply context"] && <p className="mt-2 text-xs text-slate-600">Reply context: {display(item["Reply context"])}</p>}
                      {!!item.Discussion && (
                        <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                          Discussion: {display(item.Discussion)}
                        </div>
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button
                          disabled={busy}
                          onClick={() => setSelected(item)}
                          className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-purple-50 hover:text-purple-700"
                        >
                          <Eye size={14} />
                          View record
                        </button>

                        {item.actions?.map(action => (
                          <button
                            key={action}
                            disabled={busy}
                            onClick={() => setDecision({ action, ids: [item.id] })}
                            className="rounded-lg border border-purple-200 px-3 py-2 text-xs font-medium capitalize text-purple-700 hover:bg-purple-50"
                          >
                            {action}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {data && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <span className="text-xs text-slate-500">
                Page {page} of {Math.max(1, Math.ceil(data.count / 20))}
              </span>

              <div className="flex gap-2">
                <button
                  aria-label="Previous page"
                  disabled={busy || page <= 1}
                  onClick={() => {
                    setPage(value => value - 1);
                  }}
                  className="rounded-lg border border-slate-200 p-2 disabled:opacity-30"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="rounded-lg bg-purple-700 px-4 py-2 text-sm text-white">
                  {page}
                </span>

                <button
                  aria-label="Next page"
                  disabled={busy || !data.next}
                  onClick={() => {
                    setPage(value => value + 1);
                  }}
                  className="rounded-lg border border-slate-200 p-2 disabled:opacity-30"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs leading-5 text-slate-500">
        <ShieldCheck size={20} className="shrink-0 text-purple-600" />
        Moderation actions are permission-controlled and recorded by the server.
        Private messages, meeting links and mentorship conversations remain protected.
      </div>

      {selected && (
        <div className="fixed inset-0 z-[100] flex justify-end bg-slate-950/40 backdrop-blur-sm">
          <button
            aria-label="Close record details"
            disabled={busy}
            onClick={() => setSelected(null)}
            className="absolute inset-0"
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Community record details"
            className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-purple-700">
                  {platform} / {label}
                </p>
                <h3 className="mt-1 text-lg font-semibold">
                  Record details
                </h3>
              </div>
              <button
                autoFocus
                disabled={busy}
                aria-label="Close details"
                onClick={() => setSelected(null)}
                className="rounded-xl bg-slate-100 p-2"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              <Status item={selected} />

              <h4 className="break-words text-xl font-semibold">
                {titleOf(selected)}
              </h4>

              {Object.entries(selected)
                .filter(([key]) => [
                  "Body", "Description", "Reason",
                ].includes(key))
                .map(([key, value]) => (
                  <div key={key} className="rounded-xl bg-slate-50 p-4">
                    <p className="mb-2 text-xs font-medium text-slate-500">
                      {key}
                    </p>
                    <p className="whitespace-pre-wrap break-words text-sm leading-7">
                      {display(value)}
                    </p>
                  </div>
                ))}

              <dl className="grid gap-3 sm:grid-cols-2">
                {Object.entries(selected)
                  .filter(([key]) => ![
                    "title", "actions", "id", "Body",
                    "Description", "Reason",
                  ].includes(key) && !/id$|snapshot/i.test(key))
                  .map(([key, value]) => (
                    <div key={key} className="rounded-xl border border-slate-100 p-3">
                      <dt className="text-xs text-slate-500">{humanize(key)}</dt>
                      <dd className="mt-2 break-words text-sm">
                        {/ at$|deadline/i.test(key)
                          ? readableDate(value)
                          : humanize(value)}
                      </dd>
                    </div>
                  ))}
              </dl>

              <details className="rounded-xl border border-slate-200 p-4">
                <summary className="cursor-pointer text-sm font-medium">
                  Technical references
                </summary>
                <dl className="mt-4 space-y-3">
                  {Object.entries(selected)
                    .filter(([key]) => /id$|snapshot/i.test(key))
                    .map(([key, value]) => (
                      <div key={key}>
                        <dt className="text-xs text-slate-500">{humanize(key)}</dt>
                        <dd className="mt-1 break-all text-xs">{display(value)}</dd>
                      </div>
                    ))}
                </dl>
              </details>
            </div>

            <div className="border-t border-slate-200 p-5">
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-500">
                Available moderation actions
              </p>

              <div className="flex flex-wrap gap-2">
                {selected.actions?.map(action => (
                  <button
                    key={action}
                    disabled={busy}
                    onClick={() => setDecision({
                      action,
                      ids: [selected.id],
                    })}
                    className="rounded-xl bg-purple-700 px-5 py-3 text-sm font-medium capitalize text-white"
                  >
                    {action}
                  </button>
                ))}

                {!selected.actions?.length && (
                  <p className="text-sm text-slate-500">
                    This record is read-only.
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}

      {decision && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-label="Confirm moderation decision"
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 w-fit rounded-2xl bg-purple-50 p-4 text-purple-700">
              <ShieldCheck size={27} />
            </div>

            <h3 className="text-xl font-semibold">
              {humanize(decision.action)} {decision.ids.length === 1 ? "record" : "records"}?
            </h3>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              This action affects {decision.ids.length} community
              {decision.ids.length === 1 ? " record" : " records"}.
              Successful moderation changes will be recorded by the server.
            </p>

            {decision.ids.length > 1 && (
              <p className="mt-3 text-xs text-slate-500">
                Records are processed individually. Some actions may succeed
                even if others fail.
              </p>
            )}

            {requiresReason && (
              <label className="mt-5 block">
                <span className="text-sm font-medium">
                  Moderation reason
                </span>
                <textarea
                  value={reason}
                  maxLength={1000}
                  disabled={busy}
                  onChange={event => setReason(event.target.value)}
                  placeholder="Explain why this action is necessary..."
                  className="mt-2 min-h-28 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-purple-500"
                />
                <span className="mt-1 block text-xs text-slate-500">
                  Required · {reason.length}/1000
                </span>
              </label>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                autoFocus
                disabled={busy}
                onClick={() => setDecision(null)}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm"
              >
                Cancel
              </button>

              <button
                disabled={busy || (requiresReason && !reason.trim())}
                onClick={() => void submitDecision()}
                className="rounded-xl bg-purple-700 px-5 py-3 text-sm font-medium text-white disabled:opacity-50"
              >
                {busy ? "Processing..." : "Confirm action"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
