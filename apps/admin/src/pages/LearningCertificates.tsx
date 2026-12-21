import { useEffect, useRef, useState } from "react";
import { adminCertificateApi as api } from "../services/adminLearningApi";

type Certificate = {
  id: string;
  title: string;
  recipient_name: string;
  issuer_name: string;
  kind: "course" | "path";
  status: "issued" | "revoked";
  issued_at: string;
  verification_id: string;
  download_available: boolean;
  revoked_at?: string | null;
  revocation_reason?: string;
  revoked_by?: string | null;
  student_id?: string;
  can_revoke?: boolean;
  completion_evidence?: unknown;
};

type AuditEvent = {
  id: string;
  action: string;
  actor_id: string | null;
  previous_status: string;
  new_status: string;
  created_at: string;
};

type Page<T> = {
  count: number;
  results: T[];
};

const button =
  "rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:opacity-50";

const primary =
  "rounded-lg bg-[#8700D4] px-4 py-2 text-sm text-white disabled:opacity-50";

const field =
  "rounded-lg border border-gray-300 px-3 py-2 text-sm";

const date = (value: string) =>
  new Date(value).toLocaleString();

export default function LearningCertificates() {
  const [rows, setRows] = useState<Certificate[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [kind, setKind] = useState("");
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [detail, setDetail] = useState<Certificate | null>(null);
  const [audit, setAudit] = useState<AuditEvent[]>([]);
  const [auditCount, setAuditCount] = useState(0);
  const [auditPage, setAuditPage] = useState(1);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [auditLoading, setAuditLoading] = useState(false);
  const [error, setError] = useState("");
  const [detailError, setDetailError] = useState("");
  const [auditError, setAuditError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const lock = useRef(false);
  const mounted = useRef(true);
  const downloadController = useRef<AbortController | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      downloadController.current?.abort();
    };
  }, []);

  const message = (error: unknown) =>
    error instanceof Error ? error.message : "Request failed.";

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setRows([]);
    setCount(0);
    setError("");

    api.list(page, search, status, kind, controller.signal)
      .then((result: Page<Certificate>) => {
        if (controller.signal.aborted) return;
        setRows(result.results);
        setCount(result.count);
      })
      .catch(error => {
        if (!controller.signal.aborted) setError(message(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page, search, status, kind, revision]);

  useEffect(() => {
    setDetail(null);
    setDetailError("");
    setReason("");

    if (!selected) return;

    const controller = new AbortController();
    setDetailLoading(true);

    api.detail(selected, controller.signal)
      .then((result: Certificate) => {
        if (!controller.signal.aborted) setDetail(result);
      })
      .catch(error => {
        if (!controller.signal.aborted) setDetailError(message(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setDetailLoading(false);
      });

    return () => controller.abort();
  }, [selected, revision]);

  useEffect(() => {
    setAudit([]);
    setAuditCount(0);
    setAuditError("");

    if (!selected || detail?.id !== selected) return;

    const controller = new AbortController();
    setAuditLoading(true);

    api.audit(selected, auditPage, controller.signal)
      .then((result: Page<AuditEvent>) => {
        if (controller.signal.aborted) return;
        setAudit(result.results);
        setAuditCount(result.count);
      })
      .catch(error => {
        if (!controller.signal.aborted) setAuditError(message(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setAuditLoading(false);
      });

    return () => controller.abort();
  }, [selected, detail, auditPage, revision]);

  function resetSelection() {
    setSelected(null);
    setDetail(null);
    setAuditPage(1);
    setNotice("");
    setReason("");
  }

  async function action(work: () => Promise<void>) {
    if (lock.current) return;

    lock.current = true;
    setBusy(true);
    setDetailError("");
    setNotice("");

    try {
      await work();
    } catch (error) {
      if (mounted.current) setDetailError(message(error));
    } finally {
      lock.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  async function download() {
    if (!detail?.download_available || detail.status !== "issued") return;

    if (!window.confirm(
      "Download this confidential certificate to an authorized device?"
    )) return;

    const id = detail.id;

    await action(async () => {
      const controller = new AbortController();
      downloadController.current = controller;

      const blob = await api.download(id, controller.signal);

      if (controller.signal.aborted || !mounted.current) return;

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `allnova-certificate-${id}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 30000);

      setNotice("Certificate downloaded.");
      setRevision(value => value + 1);
    });
  }

  async function revoke() {
    if (!detail?.can_revoke || !reason.trim()) return;

    if (!window.confirm(
      "Permanently revoke this certificate? This cannot be undone."
    )) return;

    const id = detail.id;

    await action(async () => {
      await api.revoke(id, reason.trim());

      if (!mounted.current) return;

      setDetail(null);
      setReason("");
      setNotice("Certificate revoked successfully.");
      setRevision(value => value + 1);
    });
  }

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-4 font-semibold">Certificates ({count})</h2>

        <form
          className="mb-5 flex flex-wrap gap-3"
          onSubmit={event => {
            event.preventDefault();
            resetSelection();
            setPage(1);
            setSearch(query.trim());
            setRevision(value => value + 1);
          }}
        >
          <input
            className={`${field} min-w-48 flex-1`}
            aria-label="Search certificates"
            placeholder="Recipient, title or certificate ID"
            value={query}
            maxLength={300}
            disabled={busy}
            onChange={event => setQuery(event.target.value)}
          />

          <select
            className={field}
            aria-label="Certificate status"
            value={status}
            disabled={busy}
            onChange={event => {
              resetSelection();
              setPage(1);
              setStatus(event.target.value);
            }}
          >
            <option value="">All statuses</option>
            <option value="issued">Valid</option>
            <option value="revoked">Revoked</option>
          </select>

          <select
            className={field}
            aria-label="Certificate type"
            value={kind}
            disabled={busy}
            onChange={event => {
              resetSelection();
              setPage(1);
              setKind(event.target.value);
            }}
          >
            <option value="">All types</option>
            <option value="course">Course</option>
            <option value="path">Learning path</option>
          </select>

          <button className={primary} disabled={busy}>Search</button>

          <button
            type="button"
            className={button}
            disabled={busy || loading}
            onClick={() => setRevision(value => value + 1)}
          >
            Refresh
          </button>
        </form>

        {error ? (
          <p role="alert" className="text-sm text-red-700">{error}</p>
        ) : loading ? (
          <p role="status">Loading certificates...</p>
        ) : !rows.length ? (
          <p className="py-10 text-center text-gray-500">No certificates found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-gray-500">
                  <th className="p-3">Recipient</th>
                  <th className="p-3">Certificate</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Issued</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(row => (
                  <tr key={row.id} className="border-b">
                    <td className="p-3">{row.recipient_name}</td>
                    <td className="p-3">
                      {row.title}
                      <p className="text-xs text-gray-500">{row.kind}</p>
                    </td>
                    <td className={`p-3 ${row.status === "issued" ? "text-green-700" : "text-red-700"}`}>
                      {row.status === "issued" ? "Valid" : "Revoked"}
                    </td>
                    <td className="p-3">{date(row.issued_at)}</td>
                    <td className="p-3">
                      <button
                        className={button}
                        disabled={busy}
                        onClick={() => {
                          setAuditPage(1);
                          setNotice("");
                          setSelected(row.id);
                        }}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-4 flex items-center justify-end gap-3">
          <button
            className={button}
            disabled={page <= 1 || busy || loading}
            onClick={() => {
              resetSelection();
              setPage(value => value - 1);
            }}
          >
            Previous
          </button>
          <span className="text-sm">Page {page}</span>
          <button
            className={button}
            disabled={page * 25 >= count || busy || loading}
            onClick={() => {
              resetSelection();
              setPage(value => value + 1);
            }}
          >
            Next
          </button>
        </div>
      </section>

      {selected && (
        <section className="space-y-5 rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex justify-between gap-3">
            <h2 className="font-semibold">Certificate details</h2>
            <button className={button} disabled={busy} onClick={resetSelection}>
              Close
            </button>
          </div>

          {detailError && (
            <p role="alert" className="text-sm text-red-700">{detailError}</p>
          )}

          {notice && (
            <p role="status" className="text-sm text-green-700">{notice}</p>
          )}

          {detailLoading && <p role="status">Loading details...</p>}

          {detail?.id === selected && (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                {[
                  ["Recipient", detail.recipient_name],
                  ["Title", detail.title],
                  ["Issuer", detail.issuer_name],
                  ["Status", detail.status],
                  ["Certificate ID", detail.id],
                  ["Verification ID", detail.verification_id],
                  ["Student ID", detail.student_id],
                  ["Issued", date(detail.issued_at)],
                  ["Revoked", detail.revoked_at ? date(detail.revoked_at) : null],
                  ["Revoked by", detail.revoked_by],
                  ["Revocation reason", detail.revocation_reason],
                ].map(([name, value]) => (
                  <div key={name}>
                    <p className="text-xs text-gray-500">{name}</p>
                    <p className="whitespace-pre-wrap break-words text-sm">{value || "—"}</p>
                  </div>
                ))}
              </div>

              <details className="rounded-lg border p-4">
                <summary className="cursor-pointer font-medium">Completion evidence</summary>
                <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap break-words text-xs">
                  {JSON.stringify(detail.completion_evidence, null, 2)}
                </pre>
              </details>

              {detail.download_available && detail.status === "issued" && (
                <button className={primary} disabled={busy} onClick={download}>
                  Download PDF
                </button>
              )}

              {detail.can_revoke && detail.status === "issued" && (
                <div className="space-y-3 rounded-lg border border-red-200 p-4">
                  <h3 className="font-semibold text-red-700">Revoke certificate</h3>
                  <textarea
                    className="w-full rounded-lg border p-3 text-sm"
                    aria-label="Revocation reason"
                    placeholder="Provide the reason for revocation."
                    value={reason}
                    maxLength={3000}
                    disabled={busy}
                    onChange={event => setReason(event.target.value)}
                  />
                  <button
                    className="rounded-lg bg-red-700 px-4 py-2 text-sm text-white disabled:opacity-50"
                    disabled={busy || !reason.trim()}
                    onClick={revoke}
                  >
                    Revoke certificate
                  </button>
                </div>
              )}

              <div className="space-y-3 border-t pt-5">
                <h3 className="font-semibold">Audit history ({auditCount})</h3>

                {auditError && <p role="alert">{auditError}</p>}
                {auditLoading && <p role="status">Loading audit history...</p>}

                {!auditLoading && !auditError && !audit.length && (
                  <p className="text-sm text-gray-500">No audit events.</p>
                )}

                {audit.map(event => (
                  <div key={event.id} className="rounded-lg border p-3 text-sm">
                    <p className="font-medium capitalize">{event.action}</p>
                    <p>{date(event.created_at)}</p>
                    <p className="break-all text-xs text-gray-500">
                      Actor: {event.actor_id || "Unavailable"}
                    </p>
                    {event.new_status && (
                      <p>{event.previous_status} → {event.new_status}</p>
                    )}
                  </div>
                ))}

                <div className="flex items-center gap-3">
                  <button
                    className={button}
                    disabled={busy || auditLoading || auditPage <= 1}
                    onClick={() => setAuditPage(value => value - 1)}
                  >
                    Previous
                  </button>
                  <span className="text-sm">Page {auditPage}</span>
                  <button
                    className={button}
                    disabled={busy || auditLoading || auditPage * 25 >= auditCount}
                    onClick={() => setAuditPage(value => value + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
