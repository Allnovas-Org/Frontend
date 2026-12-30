import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import { useEffect, useState } from "react";
import { request } from "../data/liveAccount";
import { Megaphone, Plus, Search, Clock, Archive, Pencil, Send } from "lucide-react";

type Announcement = {
  id: string;
  title: string;
  body: string;
  audience: string;
  priority: string;
  status: string;
  publish_at: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
};

type Audit = {
  id: number;
  action: string;
  administrator_id_snapshot: string;
  created_at: string;
};

type Page = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Announcement[];
};

type Draft = {
  title: string;
  body: string;
  audience: string;
  priority: string;
  publish_at: string;
  expires_at: string;
};

const BASE = "/api/v1/admin/community-announcements/";

const emptyDraft = (): Draft => ({
  title: "",
  body: "",
  audience: "all",
  priority: "normal",
  publish_at: "",
  expires_at: "",
});

const field = "w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-purple-500";
const primary = "rounded-xl bg-[#8700D4] px-4 py-3 text-sm font-semibold text-white disabled:opacity-40";
const secondary = "rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium disabled:opacity-40";

function localDate(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  ).toISOString().slice(0, 16);
}

function effectiveStatus(item: Announcement) {
  if (item.status !== "published") return item.status;
  if (item.expires_at && Date.parse(item.expires_at) <= Date.now()) return "expired";
  if (item.publish_at && Date.parse(item.publish_at) > Date.now()) return "scheduled";
  return "published";
}

function statusStyle(status: string) {
  if (status === "published") return "bg-green-50 text-green-700";
  if (status === "scheduled") return "bg-blue-50 text-blue-700";
  if (status === "draft") return "bg-amber-50 text-amber-700";
  return "bg-gray-100 text-gray-600";
}

export default function CommunityAnnouncements() {
  const [data, setData] = useState<Page | null>(null);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [audience, setAudience] = useState("");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editor, setEditor] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [history, setHistory] = useState<{
    title: string;
    records: Audit[];
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    const params = new URLSearchParams({
      page: String(page),
      search,
    });

    if (status) params.set("status", status);
    if (audience) params.set("audience", audience);

    request<Page>(BASE + "?" + params, {
      signal: controller.signal,
    })
      .then(result => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setData(null);
          setError("Unable to load announcements.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page, search, status, audience, revision]);

  function create() {
    setDraft(emptyDraft());
    setEditor("new");
    setHistory(null);
    setError("");
    setNotice("");
  }

  function edit(item: Announcement) {
    setDraft({
      title: item.title,
      body: item.body,
      audience: item.audience,
      priority: item.priority,
      publish_at: localDate(item.publish_at),
      expires_at: localDate(item.expires_at),
    });

    setEditor(item.id);
    setHistory(null);
    setError("");
    setNotice("");
  }

  function update(key: keyof Draft, value: string) {
    setDraft(current => ({ ...current, [key]: value }));
  }

  async function save() {
    if (!editor || busy || !draft.title.trim() || !draft.body.trim()) return;

    if (draft.publish_at && draft.expires_at &&
        Date.parse(draft.expires_at) <= Date.parse(draft.publish_at)) {
      setError("Expiry must be after publication.");
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const payload = {
        ...draft,
        title: draft.title.trim(),
        body: draft.body.trim(),
        publish_at: draft.publish_at
          ? new Date(draft.publish_at).toISOString() : null,
        expires_at: draft.expires_at
          ? new Date(draft.expires_at).toISOString() : null,
      };

      await request(
        editor === "new" ? BASE : BASE + editor + "/",
        {
          method: editor === "new" ? "POST" : "PATCH",
          body: JSON.stringify(payload),
        }
      );

      setNotice(editor === "new"
        ? "Announcement draft created."
        : "Announcement updated.");

      setEditor(null);
      setRevision(value => value + 1);
    } catch {
      setError("Unable to confirm the save. Refresh before retrying.");
    } finally {
      setBusy(false);
    }
  }

  async function decision(item: Announcement, action: "publish" | "archive") {
    if (busy || !window.confirm(
      "Confirm " + action + " for this announcement?"
    )) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      await request(BASE + item.id + "/", {
        method: "POST",
        body: JSON.stringify({ action }),
      });

      setNotice(action === "publish"
        ? "Publication approved. Visibility follows the scheduled time."
        : "Announcement archived.");

      setEditor(null);
      setHistory(null);
      setRevision(value => value + 1);
    } catch {
      setError("Unable to confirm the decision. Refresh before retrying.");
    } finally {
      setBusy(false);
    }
  }

  async function showHistory(item: Announcement) {
    if (busy) return;

    setBusy(true);
    setError("");

    try {
      const result = await request<Announcement & { history: Audit[] }>(
        BASE + item.id + "/"
      );

      setEditor(null);
      setHistory({
        title: item.title,
        records: result.history,
      });
    } catch {
      setError("Unable to load announcement history.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-[#240039] p-6 text-white">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-purple-300">
            <Megaphone size={16} /> Official communications
          </div>
          <h2 className="mt-3 text-2xl font-bold">Announcement Centre</h2>
          <p className="mt-2 max-w-xl text-sm text-purple-100">
            Publish platform updates, important notices and scheduled
            communications across the Allnova community.
          </p>
        </div>
        <button disabled={busy} onClick={create}
          className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-purple-900">
          <Plus size={18} /> New announcement
        </button>
      </div>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-xl bg-green-50 p-4 text-sm text-green-700">{notice}</p>}

      {editor && (
        <form className="space-y-4 rounded-2xl border bg-white p-5"
          onSubmit={event => { event.preventDefault(); void save(); }}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-bold">
              {editor === "new" ? "Create announcement" : "Edit announcement"}
            </h3>
            <button type="button" disabled={busy} className={secondary}
              onClick={() => setEditor(null)}>Close</button>
          </div>

          <fieldset disabled={busy} className="space-y-4">
            <label className="block space-y-2 text-sm font-medium">
              <span>Announcement title</span>
              <input required maxLength={150} className={field}
                value={draft.title}
                onChange={event => update("title", event.target.value)} />
            </label>

            <label className="block space-y-2 text-sm font-medium">
              <span>Message</span>
              <textarea required maxLength={10000} rows={6}
                className={field} value={draft.body}
                onChange={event => update("body", event.target.value)} />
              <span className="text-xs font-normal text-gray-500">
                {draft.body.length}/10000 characters
              </span>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-medium">
                <span>Audience</span>
                <AllnovaPremiumSelect className={field} value={draft.audience}
                  onChange={event => update("audience", event.target.value)}>
                  <option value="all">All platforms</option>
                  <option value="freelance">Freelance</option>
                  <option value="learning">Learning</option>
                </AllnovaPremiumSelect>
              </label>

              <label className="space-y-2 text-sm font-medium">
                <span>Priority</span>
                <AllnovaPremiumSelect className={field} value={draft.priority}
                  onChange={event => update("priority", event.target.value)}>
                  <option value="normal">Normal</option>
                  <option value="important">Important</option>
                  <option value="urgent">Urgent</option>
                </AllnovaPremiumSelect>
              </label>

              <label className="space-y-2 text-sm font-medium">
                <span>Scheduled publication</span>
                <input type="datetime-local" className={field}
                  value={draft.publish_at}
                  onChange={event => update("publish_at", event.target.value)} />
              </label>

              <label className="space-y-2 text-sm font-medium">
                <span>Expiry date (optional)</span>
                <input type="datetime-local" className={field}
                  value={draft.expires_at}
                  onChange={event => update("expires_at", event.target.value)} />
              </label>
            </div>

            <p className="rounded-xl bg-purple-50 p-3 text-xs text-purple-800">
              Times use your browser's local timezone. A new announcement
              remains a draft until you explicitly approve publication.
              Leaving publication time empty publishes immediately on approval.
            </p>

            <button className={primary}
              disabled={busy || !draft.title.trim() || !draft.body.trim()}>
              {busy ? "Saving..." : editor === "new" ? "Save draft" : "Save changes"}
            </button>
          </fieldset>
        </form>
      )}

      <div className="space-y-4 rounded-2xl border bg-white p-5">
        <form className="flex flex-wrap gap-3"
          onSubmit={event => {
            event.preventDefault();
            setPage(1);
            setSearch(query.trim());
            setRevision(value => value + 1);
          }}>
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border px-3">
            <Search size={17} className="text-gray-400" />
            <input className="w-full min-w-0 py-3 text-sm outline-none"
              aria-label="Search announcements"
              placeholder="Search announcements"
              value={query} maxLength={200} disabled={busy}
              onChange={event => setQuery(event.target.value)} />
          </div>
          <button disabled={busy} className={primary}>Search</button>
        </form>

        <div className="grid gap-3 sm:grid-cols-2">
          <AllnovaPremiumSelect className={field} value={status}
            aria-label="Filter announcement status" disabled={busy}
            onChange={event => { setStatus(event.target.value); setPage(1); }}>
            <option value="">All statuses</option>
            <option value="draft">Drafts</option>
            <option value="published">Published and scheduled</option>
            <option value="archived">Archived</option>
          </AllnovaPremiumSelect>

          <AllnovaPremiumSelect className={field} value={audience}
            aria-label="Filter announcement audience" disabled={busy}
            onChange={event => { setAudience(event.target.value); setPage(1); }}>
            <option value="">All audiences</option>
            <option value="all">Both platforms</option>
            <option value="freelance">Freelance</option>
            <option value="learning">Learning</option>
          </AllnovaPremiumSelect>
        </div>

        {loading ? (
          <p className="p-8 text-center text-sm text-gray-500">Loading announcements...</p>
        ) : data && (
          <>
            <p className="text-sm text-gray-500">{data.count} announcements</p>

            {!data.results.length && (
              <div className="space-y-3 py-12 text-center">
                <Megaphone size={36} className="mx-auto text-purple-300" />
                <p className="font-semibold">No announcements found</p>
                <p className="text-sm text-gray-500">
                  Create an official update to communicate with your community.
                </p>
              </div>
            )}

            {data.results.map(item => {
              const currentStatus = effectiveStatus(item);

              return (
                <article key={item.id} className="space-y-3 rounded-2xl border p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={"rounded-full px-3 py-1 text-xs font-medium capitalize " + statusStyle(currentStatus)}>
                      {currentStatus}
                    </span>
                    <span className="rounded-full bg-purple-50 px-3 py-1 text-xs capitalize text-purple-700">
                      {item.audience === "all" ? "All platforms" : item.audience}
                    </span>
                    {item.priority !== "normal" && (
                      <span className={"rounded-full px-3 py-1 text-xs capitalize " +
                        (item.priority === "urgent" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700")}>
                        {item.priority}
                      </span>
                    )}
                  </div>

                  <h3 className="break-words font-bold">{item.title}</h3>
                  <p className="whitespace-pre-wrap break-words text-sm text-gray-600">
                    {item.body}
                  </p>

                  <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                    {item.publish_at && <span>Publication: {new Date(item.publish_at).toLocaleString()}</span>}
                    {item.expires_at && <span>Expiry: {new Date(item.expires_at).toLocaleString()}</span>}
                  </div>

                  <div className="flex flex-wrap gap-2 border-t pt-3">
                    {item.status !== "archived" && (
                      <button disabled={busy} className={secondary}
                        onClick={() => edit(item)}>
                        <Pencil size={14} className="mr-2 inline" /> Edit
                      </button>
                    )}

                    {item.status === "draft" && (
                      <button disabled={busy} className={primary}
                        onClick={() => decision(item, "publish")}>
                        <Send size={14} className="mr-2 inline" /> Publish
                      </button>
                    )}

                    {item.status !== "archived" && (
                      <button disabled={busy} className={secondary}
                        onClick={() => decision(item, "archive")}>
                        <Archive size={14} className="mr-2 inline" /> Archive
                      </button>
                    )}

                    <button disabled={busy} className={secondary}
                      onClick={() => showHistory(item)}>
                      <Clock size={14} className="mr-2 inline" /> History
                    </button>
                  </div>
                </article>
              );
            })}

            <div className="flex items-center justify-between gap-3">
              <button className={secondary} disabled={!data.previous || busy}
                onClick={() => setPage(value => value - 1)}>Previous</button>
              <span className="text-sm">Page {page}</span>
              <button className={secondary} disabled={!data.next || busy}
                onClick={() => setPage(value => value + 1)}>Next</button>
            </div>
          </>
        )}
      </div>

      {history && (
        <div className="space-y-4 rounded-2xl border bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-bold">History: {history.title}</h3>
            <button className={secondary} onClick={() => setHistory(null)}>Close</button>
          </div>
          <p className="text-xs text-gray-500">Latest 50 administrative records</p>
          {history.records.map(item => (
            <div key={item.id} className="rounded-xl border p-3 text-sm">
              <p className="font-semibold capitalize">{item.action}</p>
              <p className="mt-1 text-gray-500">{new Date(item.created_at).toLocaleString()}</p>
              <p className="mt-1 break-all text-xs text-gray-500">
                Administrator: {item.administrator_id_snapshot}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
