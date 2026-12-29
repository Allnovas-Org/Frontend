import { useEffect, useState } from "react";
import { Search, BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { request } from "../data/liveAccount";
import { PreviewDialog } from "./PreviewDialog";
import PathPublicationReview from "./PathPublicationReview";
import AcademicOperations from "./AcademicOperations";

interface PathRecord {
  id: string;
  name: string;
  status: string;
  difficulty: string;
  duration: string;
  price: string;
  is_free: boolean;
}

interface PathPage {
  count: number;
  next: string | null;
  previous: string | null;
  results: PathRecord[];
}

export default function LearningPathCatalogue() {
  const [expanded, setExpanded] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState<PathPage | null>(null);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<PathRecord | null>(null);

  useEffect(() => {
    if (!expanded) return;

    const controller = new AbortController();

    setData(null);
    setError(false);

    const params = new URLSearchParams({
      page: String(page),
      search: search.trim(),
    });

    request<PathPage>(
      `/api/v1/admin/learning/paths/?${params}`,
      { signal: controller.signal }
    ).then(result => {
      if (controller.signal.aborted) return;

      if (
        !Array.isArray(result.results) ||
        !Number.isSafeInteger(result.count) ||
        result.count < 0
      ) {
        throw new Error("Invalid learning path catalogue");
      }

      setData(result);
    }).catch(() => {
      if (!controller.signal.aborted) setError(true);
    });

    return () => controller.abort();
  }, [expanded, search, page, revision]);

  return (
    <section className="my-5 rounded-xl border border-gray-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-purple-50 p-3 text-purple-700">
            <BookOpen size={22} />
          </div>
          <div>
            <h2 className="font-semibold">Learning Paths</h2>
            <p className="mt-1 text-xs text-gray-500">
              Career programmes, stages and academic requirements
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(v => !v)}
          className="rounded-lg border border-purple-200 px-4 py-2 text-sm font-medium text-purple-700">
          {expanded ? "Hide catalogue" : "Manage learning paths"}
        </button>
      </div>

      {expanded && (
        <div className="space-y-4 border-t border-gray-100 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex min-w-0 items-center gap-2 rounded-lg border border-gray-200 px-3 py-2">
              <Search size={16} className="text-gray-400" />
              <input
                aria-label="Search learning paths"
                value={search}
                maxLength={200}
                placeholder="Search learning paths..."
                onChange={event => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                className="min-w-0 bg-transparent text-sm outline-none"
              />
            </label>
            {data && (
              <span className="text-sm text-gray-500">
                {data.count} learning paths
              </span>
            )}
          </div>

          {error ? (
            <div role="alert" className="rounded-lg bg-amber-50 p-4">
              <p>Unable to load learning paths.</p>
              <button
                type="button"
                onClick={() => setRevision(v => v + 1)}
                className="mt-2 font-medium text-purple-700">
                Try again
              </button>
            </div>
          ) : !data ? (
            <div role="status"
              className="animate-pulse rounded-lg bg-gray-50 p-8">
              Loading learning paths...
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs text-gray-500">
                    <tr>
                      {["Learning path", "Difficulty", "Duration", "Status", "Action"].map(label => (
                        <th key={label} scope="col" className="px-4 py-3 font-medium">
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.results.map(path => (
                      <tr key={path.id} className="border-b border-gray-100">
                        <td className="px-4 py-4 font-medium">
                          {path.name || "Untitled learning path"}
                        </td>
                        <td className="px-4 py-4">{path.difficulty}</td>
                        <td className="px-4 py-4">{path.duration}</td>
                        <td className="px-4 py-4">
                          <span className="rounded-full bg-purple-50 px-3 py-1 text-xs text-purple-700">
                            {path.status}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <button
                            type="button"
                            onClick={() => setSelected(path)}
                            className="font-medium text-purple-700 hover:underline">
                            View details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {!data.results.length && (
                <div className="rounded-xl border border-dashed border-gray-200 p-10 text-center">
                  <BookOpen size={28} className="mx-auto text-gray-400" />
                  <p className="mt-3 font-medium">No learning paths found</p>
                  <p className="mt-1 text-sm text-gray-500">
                    Learning paths will appear here when available.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-end gap-3">
                <button type="button"
                  aria-label="Previous page"
                  disabled={!data.previous}
                  onClick={() => setPage(v => Math.max(1, v - 1))}
                  className="rounded-lg border p-2 disabled:opacity-30">
                  <ChevronLeft size={16} />
                </button>
                <span className="text-sm text-gray-500">Page {page}</span>
                <button type="button"
                  aria-label="Next page"
                  disabled={!data.next}
                  onClick={() => setPage(v => v + 1)}
                  className="rounded-lg border p-2 disabled:opacity-30">
                  <ChevronRight size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {selected && (
        <PreviewDialog
          title={selected.name || "Learning path details"}
          onClose={() => setSelected(null)}>
          <PathPublicationReview key={selected.id} id={selected.id} onDone={()=>{setSelected(null);setRevision(v=>v+1)}} />
          <AcademicOperations
            kind="paths"
            id={selected.id}
          />
        </PreviewDialog>
      )}
    </section>
  );
}
