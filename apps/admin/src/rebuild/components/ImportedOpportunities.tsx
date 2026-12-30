import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import { useEffect, useState } from "react";
import {
  Globe2,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";

import {
  AggregationApiError,
  fetchImportedOpportunities,
  fetchImportRuns,
  moderateImportedOpportunity,
  type ImportedOpportunity,
  type ImportRun,
} from "../../services/adminAggregationApi";

const date = (value: string | null) => {
  if (!value) return "Not available";

  const parsed = new Date(value);

  return Number.isNaN(parsed.getTime())
    ? "Not available"
    : parsed.toLocaleString();
};

const errorMessage = (error: unknown) =>
  error instanceof Error
    ? error.message
    : "Could not complete the request.";

function Pagination({
  page,
  count,
  size,
  setPage,
}: {
  page: number;
  count: number;
  size: number;
  setPage: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(count / size));

  return (
    <div className="mt-4 flex items-center justify-between gap-3">
      <span className="text-xs text-gray-500">
        Page {page} of {pages}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
          className="rounded border px-3 py-2 disabled:opacity-40"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= pages}
          onClick={() => setPage(page + 1)}
          className="rounded border px-3 py-2 disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default function ImportedOpportunities() {
  const [rows, setRows] = useState<ImportedOpportunity[]>([]);
  const [runs, setRuns] = useState<ImportRun[]>([]);
  const [count, setCount] = useState(0);
  const [runCount, setRunCount] = useState(0);
  const [page, setPage] = useState(1);
  const [runPage, setRunPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [runsLoading, setRunsLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [runsForbidden, setRunsForbidden] = useState(false);
  const [error, setError] = useState("");
  const [runError, setRunError] = useState("");
  const [actionError, setActionError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    const timer = window.setTimeout(async () => {
      try {
        const result = await fetchImportedOpportunities(
          page,
          search,
          status,
          controller.signal,
        );

        if (controller.signal.aborted) return;

        setRows(result.results);
        setCount(result.count);
        setForbidden(false);
      } catch (failure) {
        if (controller.signal.aborted) return;

        setRows([]);

        if (
          failure instanceof AggregationApiError &&
          failure.status === 403
        ) {
          setForbidden(true);
        } else {
          setError(errorMessage(failure));
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [page, search, status, revision]);

  useEffect(() => {
    const controller = new AbortController();

    setRunsLoading(true);
    setRunError("");

    fetchImportRuns(runPage, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;

        setRuns(result.results);
        setRunCount(result.count);
        setRunsForbidden(false);
      })
      .catch((failure) => {
        if (controller.signal.aborted) return;

        setRuns([]);

        if (
          failure instanceof AggregationApiError &&
          failure.status === 403
        ) {
          setRunsForbidden(true);
        } else {
          setRunError(errorMessage(failure));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setRunsLoading(false);
      });

    return () => controller.abort();
  }, [runPage, revision]);

  async function toggle(job: ImportedOpportunity) {
    if (pending || !job.can_moderate) return;

    setPending(job.id);
    setActionError("");
    setMessage("");

    try {
      const updated = await moderateImportedOpportunity(
        job.id,
        !job.enabled,
      );

      setMessage(
        updated.enabled
          ? "Opportunity enabled."
          : "Opportunity disabled.",
      );

      setRevision((value) => value + 1);
    } catch (failure) {
      setActionError(errorMessage(failure));
    } finally {
      setPending(null);
    }
  }

  if (forbidden && runsForbidden) return null;

  return (
    <section className="mt-10 rounded-xl border border-gray-200 bg-white p-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-purple-50 p-3 text-[#650b83]">
            <Globe2 size={22} />
          </div>
          <div>
            <h2 className="text-lg font-semibold">
              Imported Opportunities
            </h2>
            <p className="mt-1 text-xs leading-5 text-gray-500">
              Manage listings supplied by approved job providers.
              Native projects and contracts are unaffected.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setRevision((value) => value + 1)}
          className="flex items-center gap-2 rounded-lg border px-3 py-2"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </header>

      {!forbidden && (
        <>
          <div className="my-5 flex flex-wrap gap-3">
            <label className="flex min-w-48 flex-1 items-center gap-2 rounded-lg border px-3">
              <Search size={16} className="text-gray-400" />
              <input
                aria-label="Search imported opportunities"
                value={search}
                maxLength={200}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search jobs or employers..."
                className="w-full bg-transparent py-3 outline-none"
              />
            </label>

            <AllnovaPremiumSelect
              aria-label="Opportunity status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className="rounded-lg border bg-white px-3 py-2"
            >
              <option value="">All statuses</option>
              <option value="available">Available</option>
              <option value="enabled">Enabled</option>
              <option value="disabled">Disabled</option>
              <option value="expired">Expired</option>
            </AllnovaPremiumSelect>
          </div>

          <p className="mb-3 text-xs text-gray-500">
            {count.toLocaleString()} matching opportunities
          </p>

          {error && <p role="alert" className="text-red-600">{error}</p>}
          {actionError && <p role="alert" className="text-red-600">{actionError}</p>}
          {message && <p role="status" className="text-green-700">{message}</p>}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-gray-50 text-xs text-gray-500">
                <tr>
                  <th className="p-3">Opportunity</th>
                  <th className="p-3">Source</th>
                  <th className="p-3">Availability</th>
                  <th className="p-3">Expires</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {!loading && rows.map((job) => (
                  <tr key={job.id} className="border-b">
                    <td className="p-3">
                      <p className="font-medium">{job.title}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {job.company_name}
                      </p>
                    </td>
                    <td className="p-3 capitalize">{job.source}</td>
                    <td className="p-3">
                      <span className={
                        job.currently_available
                          ? "text-green-700"
                          : "text-gray-500"
                      }>
                        {job.currently_available
                          ? "Available"
                          : job.enabled
                            ? "Not currently eligible"
                            : "Disabled"}
                      </span>
                    </td>
                    <td className="p-3 text-xs text-gray-500">
                      {date(job.expires_at)}
                    </td>
                    <td className="p-3">
                      {job.can_moderate ? (
                        <button
                          type="button"
                          disabled={Boolean(pending)}
                          onClick={() => void toggle(job)}
                          className="rounded-lg border px-3 py-2 text-[#650b83] disabled:opacity-50"
                        >
                          {pending === job.id
                            ? "Updating..."
                            : job.enabled
                              ? "Disable"
                              : "Enable"}
                        </button>
                      ) : (
                        <span className="text-xs text-gray-400">
                          Read only
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {loading && (
            <p role="status" className="py-8 text-center text-gray-500">
              Loading opportunities...
            </p>
          )}

          {!loading && !rows.length && !error && (
            <p className="py-8 text-center text-gray-500">
              No matching opportunities.
            </p>
          )}

          <Pagination page={page} count={count} size={20} setPage={setPage} />
        </>
      )}

      {!runsForbidden && (
        <div className="mt-8 border-t pt-6">
          <h3 className="flex items-center gap-2 font-semibold">
            <ShieldCheck size={18} className="text-[#650b83]" />
            Synchronisation history
          </h3>

          {runError && (
            <p role="alert" className="mt-3 text-red-600">{runError}</p>
          )}

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b bg-gray-50 text-gray-500">
                <tr>
                  {["Source", "Status", "Fetched", "New", "Updated",
                    "Expired", "Started"].map((label) => (
                    <th key={label} className="p-3">{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {!runsLoading && runs.map((run) => (
                  <tr key={run.id} className="border-b">
                    <td className="p-3 capitalize">{run.source}</td>
                    <td className="p-3">
                      <span className={
                        run.status === "success"
                          ? "text-green-700"
                          : run.status === "failed"
                            ? "text-red-600"
                            : "text-gray-500"
                      }>
                        {run.status}
                      </span>
                      {run.error && <p>{run.error}</p>}
                    </td>
                    <td className="p-3">{run.fetched}</td>
                    <td className="p-3">{run.created}</td>
                    <td className="p-3">{run.updated}</td>
                    <td className="p-3">{run.expired}</td>
                    <td className="p-3">{date(run.started_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {runsLoading && (
            <p className="py-6 text-center text-gray-500">
              Loading synchronisation history...
            </p>
          )}

          {!runsLoading && !runs.length && !runError && (
            <p className="py-6 text-center text-gray-500">
              No synchronisation runs recorded.
            </p>
          )}

          <Pagination
            page={runPage}
            count={runCount}
            size={10}
            setPage={setRunPage}
          />
        </div>
      )}
    </section>
  );
}
