import InternshipModeration from "./InternshipModeration";
import { useEffect, useState } from "react";
import {
  ChevronLeft, ChevronRight,
  Search, RefreshCw, FolderOpen, X,
} from "lucide-react";

import { request } from "../data/liveAccount";
import PersonRecordDetails from "./PersonRecordDetails";

type RecordRow = {
  id: string;
  [key: string]: unknown;
};

type Page = {
  count: number;
  next: string | null;
  previous: string | null;
  results: RecordRow[];
};

type Column = {
  key: string;
  label: string;
  format?: "date" | "money";
};

interface Props {
  title: string;
  description: string;
  endpoint: string;
  columns: Column[];
  tabs?: { key: string; label: string }[];
  searchable?: boolean;
  testMode?: boolean;
  internshipModeration?: boolean;
}

function display(
  value: unknown,
  format?: Column["format"],
  currency?: unknown
) {
  if (value === null || value === undefined || value === "") {
    return "Not available";
  }

  if (format === "date" && typeof value === "string") {
    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleDateString();
  }

  if (format === "money") {
    const raw = String(value);

    if (!/^\d+$/.test(raw)) return "Invalid amount";

    const digits = raw.padStart(3, "0");

    const major = digits.slice(0, -2)
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    return `${String(currency || "NGN")} ${major}.${digits.slice(-2)}`;
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  return typeof value === "string" || typeof value === "number"
    ? String(value)
    : "See details";
}

export default function OperationsDirectory({
  title,
  description,
  endpoint,
  columns,
  tabs,
  searchable = true,
  testMode = false,
  internshipModeration = false,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState<Page | null>(null);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<RecordRow | null>(null);

  useEffect(() => {
    if (!expanded) return;

    const controller = new AbortController();

    setData(null);
    setError(false);

    const params = new URLSearchParams({
      page: String(page),
    });

    if (searchable && search.trim()) {
      params.set("search", search.trim());
    }

    request<Page>(
      `${endpoint}?${params}`,
      { signal: controller.signal }
    ).then(result => {
      if (controller.signal.aborted) return;

      if (
        !Array.isArray(result.results) ||
        !Number.isSafeInteger(result.count) ||
        result.count < 0
      ) {
        throw new Error("Invalid directory response");
      }

      setData(result);
    }).catch(() => {
      if (!controller.signal.aborted) setError(true);
    });

    return () => controller.abort();
  }, [expanded, endpoint, page, search, searchable, revision]);

  return (
    <section className="my-5 rounded-2xl border border-gray-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-gray-900">{title}</h3>
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        </div>

        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => {
            setExpanded(value => !value);
            setSelected(null);
          }}
          className="rounded-lg bg-[#710DB1] px-4 py-2.5 text-sm font-medium text-white"
        >
          {expanded ? "Close directory" : "View records"}
        </button>
      </div>

      {testMode && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          Test environment only. These records do not represent live revenue.
        </div>
      )}

      {expanded && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            {searchable && (
              <label className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border px-3">
                <Search size={16} className="text-gray-400" />
                <input
                  aria-label={`Search ${title}`}
                  value={search}
                  maxLength={200}
                  onChange={event => {
                    setSearch(event.target.value);
                    setPage(1);
                    setSelected(null);
                  }}
                  placeholder="Search records..."
                  className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none"
                />
              </label>
            )}

            <button
              type="button"
              aria-label={`Refresh ${title}`}
              onClick={() => setRevision(value => value + 1)}
              className="rounded-lg border p-2.5"
            >
              <RefreshCw size={16} />
            </button>
          </div>

          {error ? (
            <div role="alert" className="rounded-lg bg-amber-50 p-5 text-sm">
              Unable to load records. Check your access or try again.
            </div>
          ) : !data ? (
            <div role="status" className="animate-pulse rounded-lg bg-gray-50 p-8">
              Loading records...
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-500">
                {data.count} records
              </p>

              {!data.results.length ? (
                <div className="rounded-xl border border-dashed p-10 text-center">
                  <FolderOpen size={30} className="mx-auto text-gray-400" />
                  <p className="mt-3 font-medium">No records found</p>
                  <p className="mt-1 text-sm text-gray-500">
                    Available records will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-500">
                      <tr>
                        {columns.map(column => (
                          <th key={column.key} className="whitespace-nowrap p-3 font-medium">
                            {column.label}
                          </th>
                        ))}
                        {tabs && <th className="p-3">Action</th>}
                      </tr>
                    </thead>

                    <tbody className="divide-y">
                      {data.results.map(row => (
                        <tr key={row.id}>
                          {columns.map(column => (
                            <td key={column.key} className="p-3">
                              {display(
                                row[column.key],
                                column.format,
                                row.currency
                              )}
                            </td>
                          ))}

                          {tabs && (
                            <td className="p-3">
                              <button
                                type="button"
                                onClick={() => setSelected(row)}
                                className="whitespace-nowrap font-medium text-[#710DB1]"
                              >
                                View details
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={!data.previous}
                  onClick={() => {
                    setPage(value => Math.max(1, value - 1));
                    setSelected(null);
                  }}
                  className="rounded-lg border p-2 disabled:opacity-30"
                >
                  <ChevronLeft size={16} />
                </button>

                <span className="text-sm">Page {page}</span>

                <button
                  type="button"
                  aria-label="Next page"
                  disabled={!data.next}
                  onClick={() => {
                    setPage(value => value + 1);
                    setSelected(null);
                  }}
                  className="rounded-lg border p-2 disabled:opacity-30"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </>
          )}

          {selected && tabs && (
            <div className="rounded-xl border border-purple-100 p-4">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="font-semibold">Record details</h4>
                <button
                  type="button"
                  aria-label="Close record details"
                  onClick={() => setSelected(null)}
                  className="rounded-lg p-2 hover:bg-gray-100"
                >
                  <X size={18} />
                </button>
              </div>

              {internshipModeration && (
                <InternshipModeration
                  key={`${selected.id}-${revision}`}
                  id={selected.id}
                  onChanged={() => {
                    setSelected(null);
                    setRevision(value => value + 1);
                  }}
                />
              )}

              <PersonRecordDetails
                key={selected.id}
                userId={selected.id}
                endpoint={endpoint}
                tabs={tabs}
              />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
