import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import { useEffect, useState } from "react";
import { request } from "../data/liveAccount";

const endpoint = "/api/v1/admin/support/tickets/";

const statuses = [
  "open", "in_progress", "waiting", "resolved", "closed"
];

const priorities = ["low", "normal", "high", "urgent"];

interface Reply {
  id: string;
  body: string;
  internal: boolean;
  sender: string;
  created_at: string;
}

interface Audit {
  action: string;
  previous_value: string;
  new_value: string;
  created_at: string;
}

interface Ticket {
  id: string;
  subject: string;
  platform: string;
  status: string;
  priority: string;
  username: string;
  email: string;
  mobile?: string;
  company?: string;
  assigned_to?: string | null;
  message?: string;
  created_at: string;
  reply_count?: number;
  replies?: Reply[];
  audit?: Audit[];
}

interface Page {
  count: number;
  next: string | null;
  results: Ticket[];
}

const label = (value: string) => value.replace(/_/g, " ");

export default function SupportManagement() {
  const [expanded, setExpanded] = useState(true);
  const [data, setData] = useState<Page | null>(null);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [platform, setPlatform] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [body, setBody] = useState("");
  const [internal, setInternal] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!expanded) return;

    const controller = new AbortController();

    setLoading(true);
    setData(null);
    setError("");

    const params = new URLSearchParams({
      page: String(page),
    });

    if (platform) params.set("platform", platform);
    if (status) params.set("status", status);
    if (priority) params.set("priority", priority);
    if (search.trim()) params.set("search", search.trim());

    request<Page>(
      `${endpoint}?${params}`,
      { signal: controller.signal }
    ).then(result => {
      if (!controller.signal.aborted) setData(result);
    }).catch(() => {
      if (!controller.signal.aborted) {
        setError("Unable to load support tickets.");
      }
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });

    return () => controller.abort();
  }, [expanded, platform, status, priority, search, page, revision]);

  async function openTicket(id: string) {
    setBusy(true);
    setError("");
    setSelected(null);
    setBody("");
    setInternal(false);

    try {
      const ticket = await request<Ticket>(
        `${endpoint}${encodeURIComponent(id)}/`
      );
      setSelected(ticket);
    } catch {
      setError("Unable to open this ticket.");
    } finally {
      setBusy(false);
    }
  }

  async function update(
    action: "decision" | "reply",
    values: Record<string, unknown>
  ) {
    if (!selected || busy) return;

    setBusy(true);
    setError("");

    try {
      const ticket = await request<Ticket>(
        `${endpoint}${encodeURIComponent(selected.id)}/${action}/`,
        {
          method: "POST",
          body: JSON.stringify(values),
        }
      );

      setSelected(ticket);

      if (action === "reply") setBody("");

      setRevision(value => value + 1);
    } catch {
      setError("Unable to save changes. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  const inputClass =
    "rounded-lg border bg-transparent px-3 py-2 text-sm";

  return (
    <section className="my-6 rounded-2xl border">
      <button
        type="button"
        disabled={busy}
        aria-expanded={expanded}
        onClick={() => setExpanded(value => !value)}
        className="flex w-full items-center justify-between p-5 text-left"
      >
        <div>
          <h2 className="font-semibold">Support management</h2>
          <p className="mt-1 text-sm opacity-60">
            Customer requests across Freelance and Learning.
          </p>
        </div>
        <span className="text-sm font-medium text-purple-600">
          {expanded ? "Collapse" : "Open inbox"}
        </span>
      </button>

      {expanded && (
        <div className="space-y-5 border-t p-5">
          <div className="flex flex-wrap gap-2">
            <input
              className={`${inputClass} min-w-0 flex-1`}
              placeholder="Search subject, email or username"
              aria-label="Search tickets"
              value={search}
              maxLength={200}
              disabled={busy}
              onChange={event => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />

            <AllnovaPremiumSelect
              className={inputClass}
              aria-label="Platform"
              value={platform}
              disabled={busy}
              onChange={event => {
                setPlatform(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All platforms</option>
              <option value="freelance">Freelance</option>
              <option value="learning">Learning</option>
            </AllnovaPremiumSelect>

            <AllnovaPremiumSelect
              className={inputClass}
              aria-label="Ticket status"
              value={status}
              disabled={busy}
              onChange={event => {
                setStatus(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All statuses</option>
              {statuses.map(value => (
                <option key={value} value={value}>
                  {label(value)}
                </option>
              ))}
            </AllnovaPremiumSelect>

            <AllnovaPremiumSelect
              className={inputClass}
              aria-label="Priority"
              value={priority}
              disabled={busy}
              onChange={event => {
                setPriority(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All priorities</option>
              {priorities.map(value => (
                <option key={value}>{value}</option>
              ))}
            </AllnovaPremiumSelect>

            <button
              type="button"
              className={inputClass}
              disabled={busy}
              onClick={() => setRevision(value => value + 1)}
            >
              Refresh
            </button>
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {loading && <p role="status">Loading tickets...</p>}

          {data && (
            <>
              <p className="text-sm opacity-60">
                {data.count} matching tickets
              </p>

              {data.results.length === 0 && (
                <div className="rounded-xl border border-dashed p-8 text-center">
                  No support tickets found.
                </div>
              )}

              <div className="divide-y rounded-xl border">
                {data.results.map(ticket => (
                  <button
                    key={ticket.id}
                    type="button"
                    disabled={busy}
                    onClick={() => void openTicket(ticket.id)}
                    className="flex w-full items-center justify-between gap-4 p-4 text-left hover:bg-gray-500/5"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {ticket.subject}
                      </p>
                      <p className="mt-1 truncate text-xs opacity-60">
                        {ticket.email} · {ticket.platform}
                      </p>
                    </div>
                    <div className="shrink-0 text-right text-xs capitalize">
                      <p>{label(ticket.status)}</p>
                      <p className="mt-1 opacity-60">
                        {ticket.priority} priority
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between text-sm">
                <button
                  type="button"
                  className={inputClass}
                  disabled={busy || page <= 1}
                  onClick={() => setPage(value => value - 1)}
                >
                  Previous
                </button>
                <span>Page {page}</span>
                <button
                  type="button"
                  className={inputClass}
                  disabled={busy || !data.next}
                  onClick={() => setPage(value => value + 1)}
                >
                  Next
                </button>
              </div>
            </>
          )}

          {selected && (
            <div className="space-y-5 rounded-xl border p-5">
              <div className="flex justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="break-words font-semibold">
                    {selected.subject}
                  </h3>
                  <p className="mt-1 break-all text-xs opacity-60">
                    Reference: {selected.id}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setSelected(null)}
                  className="text-sm text-purple-600"
                >
                  Close
                </button>
              </div>

              <div className="grid gap-3 text-sm sm:grid-cols-2">
                <p>Customer: {selected.username}</p>
                <p className="break-all">Email: {selected.email}</p>
                <p>Mobile: {selected.mobile || "Not supplied"}</p>
                <p>Company: {selected.company || "Not supplied"}</p>
              </div>

              <div className="whitespace-pre-wrap break-words rounded-lg bg-gray-500/5 p-4 text-sm">
                {selected.message}
              </div>

              <div className="flex flex-wrap gap-2">
                <AllnovaPremiumSelect
                  aria-label="Change status"
                  className={inputClass}
                  value={selected.status}
                  disabled={busy}
                  onChange={event => void update("decision", {
                    status: event.target.value
                  })}
                >
                  {statuses.map(value => (
                    <option key={value} value={value}>
                      {label(value)}
                    </option>
                  ))}
                </AllnovaPremiumSelect>

                <AllnovaPremiumSelect
                  aria-label="Change priority"
                  className={inputClass}
                  value={selected.priority}
                  disabled={busy}
                  onChange={event => void update("decision", {
                    priority: event.target.value
                  })}
                >
                  {priorities.map(value => (
                    <option key={value}>{value}</option>
                  ))}
                </AllnovaPremiumSelect>

                <button
                  type="button"
                  className={inputClass}
                  disabled={busy}
                  onClick={() => void update("decision", {
                    assign_to_me: true
                  })}
                >
                  Assign to me
                </button>

                {selected.assigned_to && (
                  <button
                    type="button"
                    className={inputClass}
                    disabled={busy}
                    onClick={() => void update("decision", {
                      assign_to_me: false
                    })}
                  >
                    Unassign
                  </button>
                )}
              </div>

              <h4 className="font-medium">Conversation</h4>

              {(selected.reply_count || 0) > 100 && (
                <p className="text-xs opacity-60">
                  Showing the latest 100 replies.
                </p>
              )}

              {selected.replies?.map(reply => (
                <div
                  key={reply.id}
                  className={`rounded-lg border p-4 ${
                    reply.internal ? "border-amber-300 bg-amber-500/5" : ""
                  }`}
                >
                  <p className="text-xs font-medium">
                    {reply.internal ? "Internal note" : reply.sender}
                  </p>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm">
                    {reply.body}
                  </p>
                  <p className="mt-2 text-xs opacity-60">
                    {new Date(reply.created_at).toLocaleString()}
                  </p>
                </div>
              ))}

              <textarea
                value={body}
                maxLength={5000}
                disabled={busy}
                rows={4}
                aria-label="Support response"
                placeholder="Write a support response..."
                onChange={event => setBody(event.target.value)}
                className={`${inputClass} w-full`}
              />

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={internal}
                  disabled={busy}
                  onChange={event => setInternal(event.target.checked)}
                />
                Internal note — hidden from customer
              </label>

              <button
                type="button"
                disabled={busy || !body.trim()}
                onClick={() => void update("reply", {
                  body: body.trim(),
                  internal
                })}
                className="rounded-lg bg-purple-700 px-4 py-2 text-sm text-white disabled:opacity-50"
              >
                {busy ? "Saving..." : internal ? "Save note" : "Save customer reply"}
              </button>

              <p className="text-xs opacity-60">
                Customer replies are stored in the support system.
                Email delivery is not enabled yet.
              </p>

              <details className="rounded-lg border p-4">
                <summary className="cursor-pointer text-sm font-medium">
                  Administrator audit history
                </summary>

                {selected.audit?.map((event, index) => (
                  <div
                    key={`${event.created_at}-${index}`}
                    className="mt-3 border-t pt-3 text-xs"
                  >
                    <p className="capitalize">{label(event.action)}</p>
                    <p className="break-all opacity-60">
                      {event.previous_value || "—"} → {event.new_value || "—"}
                    </p>
                    <p className="opacity-60">
                      {new Date(event.created_at).toLocaleString()}
                    </p>
                  </div>
                ))}
              </details>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
