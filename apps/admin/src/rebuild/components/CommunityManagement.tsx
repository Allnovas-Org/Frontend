import { useEffect, useState } from "react";
import { request } from "../data/liveAccount";

const sections = {
  Freelance: [
    ["freelance-posts", "Posts"],
    ["freelance-comments", "Comments"],
    ["freelance-groups", "Groups"],
    ["freelance-memberships", "Memberships"],
    ["freelance-reports", "Reports"],
    ["freelance-audit", "Moderation history"],
    ["group-audit", "Group activity"],
  ],
  Learning: [
    ["learning-posts", "Posts"],
    ["learning-comments", "Comments"],
    ["learning-reports", "Reports"],
    ["learning-audit", "Moderation history"],
    ["learning-events", "Events"],
    ["event-registrations", "Registrations"],
    ["mentor-offerings", "Mentors"],
    ["mentorship-requests", "Mentorship requests"],
    ["mentorship-activities", "Workspace activity"],
    ["learning-opportunities", "Opportunities"],
  ],
} as const;

type Platform = keyof typeof sections;

type Entry = Record<string, unknown> & {
  id: string;
  title: string;
  actions?: string[];
};

interface Page {
  count: number;
  next: string | null;
  previous: string | null;
  results: Entry[];
}

function display(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "Not available";
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  return "Structured record";
}

export default function CommunityManagement() {
  const [expanded, setExpanded] = useState(false);
  const [platform, setPlatform] = useState<Platform>("Freelance");
  const [kind, setKind] = useState<string>("freelance-posts");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState<Page | null>(null);
  const [selected, setSelected] = useState<Entry | null>(null);
  const [decision, setDecision] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  const searchable = [
    "freelance-posts",
    "freelance-comments",
    "freelance-groups",
    "freelance-reports",
    "freelance-audit",
    "learning-posts",
    "learning-comments",
    "learning-reports",
    "learning-audit",
    "learning-events",
    "mentor-offerings",
    "learning-opportunities",
  ].includes(kind);

  useEffect(() => {
    if (!expanded) return;

    const controller = new AbortController();

    setLoading(true);
    setData(null);
    setError("");

    const params = new URLSearchParams({
      page: String(page),
    });

    if (searchable && query.trim()) {
      params.set("search", query.trim());
    }

    request<Page>(
      `/api/v1/admin/community/${kind}/?${params}`,
      { signal: controller.signal }
    ).then(result => {
      if (controller.signal.aborted) return;

      if (
        !Array.isArray(result.results) ||
        !Number.isSafeInteger(result.count)
      ) {
        throw new Error("Invalid community response");
      }

      setData(result);
    }).catch(() => {
      if (!controller.signal.aborted) {
        setError(
          "Unable to load community records. Check permissions or retry."
        );
      }
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });

    return () => controller.abort();
  }, [expanded, kind, page, query, revision, searchable]);

  function reset(nextKind: string) {
    setKind(nextKind);
    setPage(1);
    setQuery("");
    setSelected(null);
    setDecision(null);
    setError("");
    setData(null);
  }

  async function submitDecision() {
    if (!selected || !decision || busy) return;

    if (!selected.actions?.includes(decision)) return;

    setBusy(true);
    setError("");

    try {
      await request(
        `/api/v1/admin/community/${kind}/${encodeURIComponent(selected.id)}/decision/`,
        {
          method: "POST",
          body: JSON.stringify({ action: decision }),
        }
      );

      setSelected(null);
      setDecision(null);
      setRevision(value => value + 1);
    } catch {
      setError("The moderation decision could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="my-6 overflow-hidden rounded-2xl border bg-white">
      <button
        type="button"
        disabled={busy}
        aria-expanded={expanded}
        onClick={() => setExpanded(value => !value)}
        className="flex w-full items-center justify-between p-5 text-left"
      >
        <div>
          <h2 className="font-semibold">Community management</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage and monitor Freelance and Learning communities.
          </p>
        </div>
        <span className="text-sm font-medium text-purple-700">
          {expanded ? "Collapse" : "Open workspace"}
        </span>
      </button>

      {expanded && (
        <div className="space-y-5 border-t p-5">
          <div className="flex flex-wrap gap-2">
            {(["Freelance", "Learning"] as Platform[]).map(item => (
              <button
                key={item}
                type="button"
                disabled={busy}
                onClick={() => {
                  setPlatform(item);
                  reset(sections[item][0][0]);
                }}
                className={`rounded-lg px-5 py-2 text-sm font-medium ${
                  platform === item
                    ? "bg-purple-700 text-white"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 border-b pb-4">
            {sections[platform].map(([key, label]) => (
              <button
                key={key}
                type="button"
                disabled={busy}
                onClick={() => reset(key)}
                className={`rounded-lg px-3 py-2 text-sm ${
                  kind === key
                    ? "bg-purple-50 font-medium text-purple-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {searchable && (
              <input
                value={query}
                maxLength={200}
                disabled={busy}
                placeholder="Search community records..."
                aria-label="Search community records"
                onChange={event => {
                  setQuery(event.target.value);
                  setPage(1);
                  setSelected(null);
                  setDecision(null);
                }}
                className="min-w-0 flex-1 rounded-lg border px-4 py-2 text-sm"
              />
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setSelected(null);
                setDecision(null);
                setRevision(value => value + 1);
              }}
              className="rounded-lg border px-4 py-2 text-sm"
            >
              Refresh
            </button>

            {data && (
              <span className="text-sm text-gray-500">
                {data.count} records
              </span>
            )}
          </div>

          {loading && (
            <p role="status" className="py-8 text-center text-sm text-gray-500">
              Loading community records...
            </p>
          )}

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {data && data.results.length === 0 && (
            <div className="rounded-xl border border-dashed p-8 text-center">
              <h3 className="font-medium">No records found</h3>
              <p className="mt-2 text-sm text-gray-500">
                Community activity will appear here when available.
              </p>
            </div>
          )}

          {data && data.results.length > 0 && (
            <div className="divide-y rounded-xl border">
              {data.results.map(item => (
                <button
                  key={item.id}
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setSelected(item);
                    setDecision(null);
                    setError("");
                  }}
                  className="flex w-full items-center justify-between gap-4 p-4 text-left hover:bg-gray-50"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {display(
                        item.Title ||
                        item.Name ||
                        item.Headline ||
                        item.Organization ||
                        item.Body ||
                        item.Action ||
                        item.Reason ||
                        item.title
                      )}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {display(item.Status || item.Category || item.Kind || item["Created at"])}
                    </p>
                  </div>

                  <span className="shrink-0 text-sm text-purple-700">
                    View details
                  </span>
                </button>
              ))}
            </div>
          )}

          {data && (
            <div className="flex items-center justify-between">
              <button
                type="button"
                disabled={busy || page <= 1}
                onClick={() => {
                  setSelected(null);
                  setDecision(null);
                  setPage(value => value - 1);
                }}
                className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-gray-500">Page {page}</span>

              <button
                type="button"
                disabled={busy || !data.next}
                onClick={() => {
                  setSelected(null);
                  setDecision(null);
                  setPage(value => value + 1);
                }}
                className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}

          {selected && (
            <section className="space-y-4 rounded-xl border p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Record details</h3>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setSelected(null);
                    setDecision(null);
                  }}
                  className="text-sm text-purple-700"
                >
                  Close
                </button>
              </div>

              <dl className="grid gap-4 sm:grid-cols-2">
                {Object.entries(selected)
                  .filter(([key]) => !["title", "actions"].includes(key))
                  .map(([key, value]) => (
                    <div key={key} className="min-w-0 rounded-lg bg-gray-50 p-3">
                      <dt className="text-xs text-gray-500">{key}</dt>
                      <dd className="mt-1 whitespace-pre-wrap break-words text-sm">
                        {display(value)}
                      </dd>
                    </div>
                  ))}
              </dl>

              {!decision && (
                <div className="flex flex-wrap gap-2">
                  {selected.actions?.map(action => (
                    <button
                      key={action}
                      type="button"
                      onClick={() => setDecision(action)}
                      className="rounded-lg border border-purple-200 px-4 py-2 text-sm font-medium capitalize text-purple-700"
                    >
                      {action}
                    </button>
                  ))}
                </div>
              )}

              {decision && (
                <div className="space-y-3 rounded-lg border p-4">
                  <p className="text-sm">
                    Confirm that you want to {decision} this record.
                    This changes the selected record's visibility or status.
                  </p>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void submitDecision()}
                      className="rounded-lg bg-purple-700 px-4 py-2 text-sm text-white disabled:opacity-50"
                    >
                      {busy ? "Submitting..." : "Confirm decision"}
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setDecision(null)}
                      className="rounded-lg border px-4 py-2 text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          <p className="text-xs text-gray-500">
            Private messages, meeting links and mentorship
            conversation content are excluded from this workspace.
          </p>
        </div>
      )}
    </section>
  );
}
