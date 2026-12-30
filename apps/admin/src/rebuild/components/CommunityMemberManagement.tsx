import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import { useEffect, useState } from "react";
import { request } from "../data/liveAccount";

type Platform = "freelance" | "learning";
type Action = "warn" | "restrict" | "release";

type History = {
  id: number;
  platform: Platform;
  action: Action;
  reason: string;
  created_at: string;
  expires_at: string | null;
  administrator_id: string | null;
};

type Member = {
  id: string;
  name: string;
  restrictions: Record<Platform, string | null>;
  history_count: number;
  history: History[];
};

type Page = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Member[];
};

const BASE = "/api/v1/admin/community-member-controls/";

export default function CommunityMemberManagement() {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState<Page | null>(null);
  const [selected, setSelected] = useState<Member | null>(null);
  const [platform, setPlatform] = useState<Platform>("freelance");
  const [action, setAction] = useState<Action>("warn");
  const [reason, setReason] = useState("");
  const [hours, setHours] = useState("24");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    const params = new URLSearchParams({
      page: String(page),
      search,
    });

    request<Page>(BASE + "?" + params, {
      signal: controller.signal,
    })
      .then(result => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setData(null);
          setError("Unable to load community members.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page, search, revision]);

  function openMember(member: Member) {
    setSelected(member);
    setPlatform("freelance");
    setAction("warn");
    setReason("");
    setHours("24");
    setError("");
    setNotice("");
  }

  async function submit() {
    if (!selected || !reason.trim() || busy) return;

    const duration = Number(hours);

    if (action === "restrict" &&
        (!Number.isInteger(duration) || duration < 1 || duration > 720)) {
      setError("Choose a duration between 1 and 720 hours.");
      return;
    }

    if (!window.confirm(
      "Confirm " + action + " for " + selected.name +
      " on " + platform + "?"
    )) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      await request(BASE, {
        method: "POST",
        body: JSON.stringify({
          member: selected.id,
          platform,
          action,
          reason: reason.trim(),
          ...(action === "restrict" ? { hours: duration } : {}),
        }),
      });

      setSelected(null);
      setReason("");
      setNotice("Community decision recorded successfully.");
      setRevision(value => value + 1);
    } catch {
      setError("Decision could not be confirmed. Refresh before retrying.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5">
      <div className="rounded-2xl bg-[#240039] p-6 text-white">
        <p className="text-xs font-semibold uppercase tracking-widest text-purple-300">
          Community safety
        </p>
        <h2 className="mt-2 text-2xl font-bold">
          Member Management
        </h2>
        <p className="mt-2 text-sm text-purple-100">
          Issue warnings, manage temporary posting restrictions and review
          administrative decisions across Freelance and Learning.
        </p>
      </div>

      <div className="rounded-xl bg-purple-50 p-4 text-sm text-purple-900">
        Restrictions apply to community discussion participation.
        They do not suspend the member's Allnova account.
      </div>

      <form className="flex flex-wrap gap-3"
        onSubmit={event => {
          event.preventDefault();
          setSelected(null);
          setPage(1);
          setSearch(query.trim());
          setRevision(value => value + 1);
        }}>
        <input
          className="min-w-0 flex-1 rounded-xl border p-3 text-sm"
          placeholder="Search member name or email"
          value={query}
          maxLength={200}
          disabled={busy}
          onChange={event => setQuery(event.target.value)}
        />
        <button disabled={busy}
          className="rounded-xl bg-[#8700D4] px-5 py-3 text-sm font-semibold text-white">
          Search
        </button>
        <button type="button" disabled={busy}
          className="rounded-xl border px-4 py-3 text-sm"
          onClick={() => {
            setSelected(null);
            setRevision(value => value + 1);
          }}>
          Refresh
        </button>
      </form>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-700">{notice}</p>}

      {loading ? (
        <p className="p-8 text-center text-sm text-gray-500">Loading members...</p>
      ) : data && (
        <>
          <p className="text-sm text-gray-500">{data.count} members</p>
          <div className="space-y-3">
            {data.results.map(member => (
              <div key={member.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4">
                <div className="min-w-0">
                  <p className="break-all font-semibold">{member.name}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(["freelance", "learning"] as Platform[]).map(p => (
                      <span key={p}
                        className={"rounded-full px-3 py-1 text-xs " +
                          (member.restrictions[p]
                            ? "bg-red-50 text-red-700"
                            : "bg-green-50 text-green-700")}>
                        {p}: {member.restrictions[p] ? "Restricted" : "Unrestricted"}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-gray-500">
                    {member.history_count} moderation records
                  </p>
                </div>
                <button disabled={busy}
                  className="rounded-lg border border-purple-200 px-4 py-2 text-sm font-medium text-purple-700"
                  onClick={() => openMember(member)}>
                  Manage member
                </button>
              </div>
            ))}
            {!data.results.length && (
              <p className="p-8 text-center text-gray-500">No members found.</p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <button disabled={!data.previous || busy}
              className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
              onClick={() => { setSelected(null); setPage(p => p - 1); }}>
              Previous
            </button>
            <span className="text-sm">Page {page}</span>
            <button disabled={!data.next || busy}
              className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
              onClick={() => { setSelected(null); setPage(p => p + 1); }}>
              Next
            </button>
          </div>
        </>
      )}

      {selected && (
        <div className="space-y-5 rounded-2xl border border-purple-200 p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="break-all font-bold">{selected.name}</h3>
            <button disabled={busy}
              className="rounded-lg border px-3 py-2 text-sm"
              onClick={() => setSelected(null)}>
              Close
            </button>
          </div>

          <fieldset disabled={busy} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-2 text-sm">
                <span>Platform</span>
                <AllnovaPremiumSelect className="w-full rounded-lg border p-3"
                  value={platform}
                  onChange={event => {
                    setPlatform(event.target.value as Platform);
                    setAction("warn");
                  }}>
                  <option value="freelance">Freelance</option>
                  <option value="learning">Learning</option>
                </AllnovaPremiumSelect>
              </label>

              <label className="space-y-2 text-sm">
                <span>Administrative action</span>
                <AllnovaPremiumSelect className="w-full rounded-lg border p-3"
                  value={action}
                  onChange={event => setAction(event.target.value as Action)}>
                  <option value="warn">Issue warning</option>
                  {selected.restrictions[platform] ? (
                    <option value="release">Lift restriction</option>
                  ) : (
                    <option value="restrict">Restrict posting</option>
                  )}
                </AllnovaPremiumSelect>
              </label>
            </div>

            {selected.restrictions[platform] && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                Restricted until {new Date(selected.restrictions[platform]!).toLocaleString()}
              </p>
            )}

            {action === "restrict" && (
              <label className="block space-y-2 text-sm">
                <span>Restriction duration</span>
                <AllnovaPremiumSelect className="w-full rounded-lg border p-3"
                  value={hours}
                  onChange={event => setHours(event.target.value)}>
                  <option value="1">1 hour</option>
                  <option value="24">24 hours</option>
                  <option value="72">3 days</option>
                  <option value="168">7 days</option>
                  <option value="336">14 days</option>
                  <option value="720">30 days</option>
                </AllnovaPremiumSelect>
              </label>
            )}

            <label className="block space-y-2 text-sm">
              <span>Reason for decision (required)</span>
              <textarea
                className="w-full rounded-xl border p-3"
                rows={4}
                maxLength={1000}
                value={reason}
                onChange={event => setReason(event.target.value)}
              />
              <span className="text-xs text-gray-500">{reason.length}/1000</span>
            </label>

            <button disabled={busy || !reason.trim()}
              className="rounded-xl bg-[#8700D4] px-5 py-3 text-sm font-semibold text-white disabled:opacity-40"
              onClick={submit}>
              {busy ? "Recording..." : "Confirm decision"}
            </button>
          </fieldset>

          <div className="space-y-3 border-t pt-5">
            <h4 className="font-semibold">Moderation history</h4>
            <p className="text-xs text-gray-500">
              Showing latest {selected.history.length} of {selected.history_count} records.
            </p>
            {selected.history.map(item => (
              <div key={item.id} className="rounded-xl border p-4 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-semibold capitalize">{item.action} · {item.platform}</span>
                  <span className="text-xs text-gray-500">
                    {new Date(item.created_at).toLocaleString()}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap break-words">{item.reason}</p>
                {item.expires_at && (
                  <p className="mt-2 text-xs text-gray-500">
                    Expiry: {new Date(item.expires_at).toLocaleString()}
                  </p>
                )}
                <p className="mt-2 break-all text-xs text-gray-500">
                  Administrator: {item.administrator_id || "Unavailable"}
                </p>
              </div>
            ))}
            {!selected.history.length && (
              <p className="text-sm text-gray-500">No moderation records.</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
