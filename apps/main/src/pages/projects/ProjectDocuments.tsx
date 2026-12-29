import * as React from "react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, FileText, Upload, Trash2 } from "lucide-react";
import { api } from "../../lib/axios";
import { useAuthStore } from "../../store/useAuthStore";
import { getApiErrorMessage } from "../../utils/apiError";

interface DocumentRecord {
  id: string;
  original_name: string;
  size: number;
}

interface ProjectBrief {
  target_delivery_date: string | null;
  can_manage: boolean;
  documents: DocumentRecord[];
}

export default function ProjectDocuments({
  jobId,
  manage = false,
}: {
  jobId?: string;
  manage?: boolean;
}) {
  const userId = useAuthStore(state => state.user?.id);
  const [selected, setSelected] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [removeId, setRemoveId] = useState<string | null>(null);

  const url = `/jobs/jobs/${encodeURIComponent(jobId ?? "")}/documents/`;

  const query = useQuery({
    queryKey: ["project-documents", userId, jobId],
    enabled: Boolean(userId && jobId),
    queryFn: async ({ signal }) =>
      (await api.get<ProjectBrief>(url, { signal })).data,
    retry: false,
    staleTime: 0,
  });

  const perform = async (operation: () => Promise<void>) => {
    setBusy(true);
    setError("");

    try {
      await operation();
    } catch (failure) {
      setError(getApiErrorMessage(failure, "Could not complete this action."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="my-5 space-y-4 rounded-2xl border border-purple-100 bg-white p-5">
      <div className="flex items-center gap-3">
        <FileText className="text-[#650b83]" size={22}/>
        <h3 className="font-semibold text-[#650b83]">Supporting documents</h3>
      </div>

      {!jobId ? (
        <p className="text-sm text-gray-500">
          Save this project as a draft, then reopen it to upload your brief,
          specifications or reference documents before publishing.
        </p>
      ) : query.isPending ? (
        <p className="text-sm text-gray-500">Loading documents...</p>
      ) : query.isError ? (
        <div role="alert" className="text-sm text-red-600">
          Could not load project documents.
          <button type="button" className="ml-2 underline"
            onClick={() => void query.refetch()}>Retry</button>
        </div>
      ) : (
        <>
          {!manage && query.data?.target_delivery_date && (
            <div className="rounded-xl bg-purple-50 p-3 text-sm">
              Target delivery: {query.data.target_delivery_date}
            </div>
          )}

          {!query.data?.documents.length && (
            <p className="text-sm text-gray-500">No supporting documents yet.</p>
          )}

          {query.data?.documents.map(document => (
            <div key={document.id} className="rounded-xl border border-gray-200 p-3">
              <div className="flex flex-wrap items-center gap-3">
                <FileText size={20} className="shrink-0 text-[#650b83]"/>
                <div className="min-w-0 flex-1">
                  <p className="break-all text-sm font-medium">{document.original_name}</p>
                  <p className="text-xs text-gray-500">
                    {Math.max(1, Math.round(document.size / 1024))} KB
                  </p>
                </div>

                <button type="button" disabled={busy}
                  aria-label={`Download ${document.original_name}`}
                  onClick={() => void perform(async () => {
                    const response = await api.get(
                      `${url}${document.id}/`,
                      { responseType: "blob" },
                    );
                    const objectUrl = URL.createObjectURL(response.data);
                    const link = window.document.createElement("a");
                    link.href = objectUrl;
                    link.download = document.original_name;
                    window.document.body.appendChild(link);
                    link.click();
                    link.remove();
                    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
                  })}
                  className="rounded-lg border p-2">
                  <Download size={17}/>
                </button>

                {manage && query.data?.can_manage && (
                  <button type="button" disabled={busy}
                    aria-label={`Remove ${document.original_name}`}
                    onClick={() => setRemoveId(document.id)}
                    className="rounded-lg border p-2 text-red-600">
                    <Trash2 size={17}/>
                  </button>
                )}
              </div>

              {removeId === document.id && (
                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                  Remove this document?
                  <button type="button" onClick={() => setRemoveId(null)}>
                    Cancel
                  </button>
                  <button type="button" disabled={busy}
                    className="font-semibold text-red-600"
                    onClick={() => void perform(async () => {
                      await api.delete(`${url}${document.id}/`);
                      setRemoveId(null);
                      await query.refetch();
                    })}>Remove</button>
                </div>
              )}
            </div>
          ))}

          {manage && query.data?.can_manage && (
            <div className="space-y-3 rounded-xl border border-dashed border-purple-200 bg-purple-50/30 p-4">
              <p className="text-xs text-gray-500">
                Up to five files, 8 MiB each. Supported file types are
                checked by the server and scanned before storage.
              </p>

              <input type="file" disabled={busy}
                key={selected ? "selected" : "empty"}
                aria-label="Select project document"
                onChange={event => setSelected(event.target.files?.[0] ?? null)}
                className="w-full text-sm"/>

              {selected && (
                <p className="break-all text-xs">{selected.name}</p>
              )}

              <button
                type="button"
                disabled={busy || !selected ||
                  (query.data?.documents.length ?? 0) >= 5}
                onClick={() => void perform(async () => {
                  if (!selected) return;
                  if (selected.size > 8 * 1024 * 1024) {
                    throw new Error("Choose a file smaller than 8 MiB.");
                  }

                  const body = new FormData();
                  body.append("file", selected);
                  await api.post(url, body);
                  setSelected(null);
                  await query.refetch();
                })}
                className="inline-flex items-center gap-2 rounded-lg bg-[#650b83] px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
                <Upload size={16}/>
                {busy ? "Processing..." : "Upload document"}
              </button>
            </div>
          )}

          {manage && !query.data?.can_manage && (
            <p className="text-xs text-gray-500">
              Documents are locked after proposals arrive or hiring closes.
            </p>
          )}
        </>
      )}

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </section>
  );
}
