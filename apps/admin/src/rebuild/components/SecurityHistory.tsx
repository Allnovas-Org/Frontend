import { useEffect, useState } from "react";
import { ShieldCheck, RefreshCw, History } from "lucide-react";
import { request } from "../data/liveAccount";

type Record = {
  id: string;
  category: string;
  target: string;
  administrator: string;
  action: string;
  reason: string;
  created_at: string;
};

type Page = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Record[];
};

export default function SecurityHistory() {
  const [category, setCategory] = useState("accounts");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState<Page | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    setData(null);
    setError("");

    request<Page>(
      `/api/v1/admin/security/history/?category=${category}&page=${page}`,
      { signal: controller.signal }
    ).then(result => {
      if (!controller.signal.aborted) setData(result);
    }).catch(() => {
      if (!controller.signal.aborted)
        setError("Unable to load security history.");
    });

    return () => controller.abort();
  }, [category, page, revision]);

  return (
    <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5">
      <div className="rounded-2xl bg-gradient-to-r from-[#260039] to-[#8700D4] p-6 text-white">
        <ShieldCheck size={28} className="mb-3" />
        <h2 className="text-xl font-semibold">
          Security and decision history
        </h2>
        <p className="mt-2 text-sm text-white/80">
          Review recorded administrative decisions across Allnova.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {[
          ["accounts", "Account decisions"],
          ["verification", "Identity verification"],
          ["permissions", "Permission changes"]
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => {
              setCategory(value);
              setPage(1);
            }}
            className={`rounded-xl px-4 py-2 text-sm font-medium ${
              category === value
                ? "bg-[#8700D4] text-white"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            {label}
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

      {error ? (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">
          {error}
        </p>
      ) : !data ? (
        <p role="status" className="p-6 text-center text-gray-500">
          Loading security history...
        </p>
      ) : (
        <>
          <div className="rounded-xl border p-4">
            <p className="text-sm text-gray-500">
              Recorded decisions
            </p>
            <p className="mt-1 text-3xl font-semibold">
              {data.count}
            </p>
          </div>

          {data.results.length === 0 ? (
            <p className="rounded-xl border p-8 text-center text-gray-500">
              No security decisions recorded in this category.
            </p>
          ) : (
            <div className="space-y-3">
              {data.results.map(row => (
                <article
                  key={row.id}
                  className="rounded-xl border p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <History size={18} className="text-[#8700D4]" />
                      <h3 className="font-semibold">
                        {row.action}
                      </h3>
                    </div>
                    <time className="text-xs text-gray-500">
                      {new Date(row.created_at).toLocaleString()}
                    </time>
                  </div>

                  <p className="mt-3 whitespace-pre-wrap break-words text-sm">
                    {row.reason}
                  </p>

                  <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                    <div>
                      <dt className="text-gray-500">Account ID</dt>
                      <dd className="mt-1 break-all font-mono">
                        {row.target}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-gray-500">Administrator ID</dt>
                      <dd className="mt-1 break-all font-mono">
                        {row.administrator}
                      </dd>
                    </div>
                  </dl>
                </article>
              ))}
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

            <span className="text-sm text-gray-500">
              Page {page}
            </span>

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

      <p className="text-xs text-gray-500">
        This directory is read-only and excludes identity documents,
        authentication credentials and private messages.
      </p>
    </section>
  );
}
