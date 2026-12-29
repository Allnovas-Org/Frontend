import { useEffect, useState } from "react";
import { MessageSquare, RefreshCw, ShieldCheck } from "lucide-react";
import { request } from "../data/liveAccount";

type Activity = {
  id: string;
  platform: string;
  created_at: string;
  message_count: number;
  latest_message_at: string | null;
};

type Page = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Activity[];
};

function date(value: string | null) {
  return value ? new Date(value).toLocaleString() : "No messages";
}

export default function MessagingActivity() {
  const [platform, setPlatform] = useState("freelance");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState<Page | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setData(null);
    setError("");

    request<Page>(
      `/api/v1/admin/messaging/activity/?platform=${platform}&page=${page}`,
      { signal: controller.signal }
    ).then(result => {
      if (!controller.signal.aborted) setData(result);
    }).catch(() => {
      if (!controller.signal.aborted)
        setError("Unable to load messaging activity.");
    });

    return () => controller.abort();
  }, [platform, page, revision]);

  return (
    <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5">
      <div className="rounded-2xl bg-gradient-to-r from-[#260039] to-[#8700D4] p-6 text-white">
        <MessageSquare className="mb-3" size={28} />
        <h2 className="text-xl font-semibold">Messaging activity</h2>
        <p className="mt-2 text-sm text-white/80">
          Monitor conversation activity across Allnova.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {["freelance", "learning"].map(item => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setPlatform(item);
              setPage(1);
            }}
            className={`rounded-xl px-5 py-2 text-sm font-medium capitalize ${
              platform === item
                ? "bg-[#8700D4] text-white"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            {item}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setRevision(value => value + 1)}
          className="ml-auto flex items-center gap-2 rounded-xl border px-4 py-2 text-sm"
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="flex items-start gap-3 rounded-xl bg-purple-50 p-4 text-sm text-purple-900">
        <ShieldCheck size={20} className="shrink-0" />
        <p>
          Activity records exclude private message content,
          participant identities and attachments.
        </p>
      </div>

      {error ? (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">
          {error}
        </p>
      ) : !data ? (
        <p role="status" className="p-6 text-center text-gray-500">
          Loading activity records...
        </p>
      ) : (
        <>
          <div className="rounded-xl border p-4">
            <p className="text-sm text-gray-500">Total conversations</p>
            <p className="mt-1 text-3xl font-semibold">{data.count}</p>
          </div>

          {data.results.length === 0 ? (
            <p className="rounded-xl border p-8 text-center text-gray-500">
              No conversations recorded on this platform.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    {["Conversation ID", "Messages", "Created", "Last activity"].map(label => (
                      <th key={label} className="p-3 font-medium">{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.results.map(row => (
                    <tr key={row.id} className="border-b">
                      <td className="p-3 font-mono text-xs">{row.id}</td>
                      <td className="p-3">{row.message_count}</td>
                      <td className="p-3">{date(row.created_at)}</td>
                      <td className="p-3">{date(row.latest_message_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex items-center justify-between">
            <button
              disabled={!data.previous}
              onClick={() => setPage(value => value - 1)}
              className="rounded-lg border px-4 py-2 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm text-gray-500">Page {page}</span>
            <button
              disabled={!data.next}
              onClick={() => setPage(value => value + 1)}
              className="rounded-lg border px-4 py-2 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </>
      )}
    </section>
  );
}
