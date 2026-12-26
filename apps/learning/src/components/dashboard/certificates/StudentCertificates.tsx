import { LoadingSkeleton } from '../../../shared/components/LoadingSkeleton'
import { useEffect, useRef, useState } from "react";
import {
  Award,
  Download,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  certificatesApi,
  type CertificatePage,
  type Certificate,
} from "../../../shared/api/certificates";

export function StudentCertificates() {
  const [data, setData] =
    useState<CertificatePage<Certificate> | null>(null);

  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const downloadController =
    useRef<AbortController | null>(null);

  useEffect(() => {
    return () => downloadController.current?.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    setData(null);
    setError(false);

    certificatesApi.list(page, controller.signal)
      .then(result => {
        if (!controller.signal.aborted) {
          setData(result);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError(true);
        }
      });

    return () => controller.abort();
  }, [page, revision]);

  async function download(certificate: Certificate) {
    if (busy || !certificate.download_available) return;

    const controller = new AbortController();
    downloadController.current = controller;

    setBusy(certificate.id);
    setNotice("");

    try {
      await certificatesApi.download(
        certificate.id,
        controller.signal
      );
    } catch (error) {
      if (!controller.signal.aborted) {
        setNotice(
          error instanceof Error
            ? error.message
            : "Download failed. Please try again."
        );
        setRevision(value => value + 1);
      }
    } finally {
      if (!controller.signal.aborted) setBusy(null);
    }
  }

  return (
    <section className="rounded-xl bg-white p-6 shadow-[4px_4px_14px_-2px_rgba(0,0,0,0.08)]">
      <div className="mb-4 flex items-center gap-2">
        <Award size={20} className="text-primary" />
        <h3 className="text-sm font-bold text-gray-900">
          My certificates
        </h3>
        {data && (
          <span className="ml-auto text-xs text-gray-500">
            {data.count} certificates
          </span>
        )}
      </div>

      {notice && (
        <p role="alert" className="mb-3 text-sm text-red-600">
          {notice}
        </p>
      )}

      {error ? (
        <div className="text-sm text-gray-500">
          <p role="alert">Unable to load certificates.</p>
          <button
            type="button"
            className="mt-2 font-semibold text-primary"
            onClick={() => setRevision(value => value + 1)}
          >
            Try again
          </button>
        </div>
      ) : !data ? (
        <LoadingSkeleton kind="cards" label="Loading certificates..." />
      ) : data.count === 0 ? (
        <p className="text-sm text-gray-500">
          Complete eligible courses or learning paths
          to earn your certificates.
        </p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {data.results.map(certificate => (
              <article
                key={certificate.id}
                className="rounded-xl border border-gray-100 p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-xs text-gray-500">
                    {certificate.kind === "course"
                      ? "Course completion"
                      : "Learning path completion"}
                  </span>

                  <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                    certificate.status === "issued"
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}>
                    {certificate.status === "issued"
                      ? "Valid"
                      : "Revoked"}
                  </span>
                </div>

                <h4 className="break-words text-sm font-semibold text-gray-900">
                  {certificate.title}
                </h4>

                <p className="mt-1 text-xs text-gray-500">
                  {certificate.recipient_name}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  {certificate.issuer_name} ·{" "}
                  {new Date(
                    certificate.issued_at
                  ).toLocaleDateString()}
                </p>

                <div className="mt-4 flex flex-wrap gap-3">
                  {certificate.status === "issued" &&
                    certificate.download_available && (
                      <button
                        type="button"
                        disabled={busy !== null}
                        onClick={() => download(certificate)}
                        className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                      >
                        <Download size={14} />
                        {busy === certificate.id
                          ? "Downloading..."
                          : "Download PDF"}
                      </button>
                    )}

                  <a
                    href={`/verify/${encodeURIComponent(certificate.verification_id)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary"
                  >
                    Verify <ExternalLink size={12} />
                  </a>
                </div>

                {certificate.status === "revoked" && (
                  <p className="mt-3 text-xs text-red-600">
                    This certificate is no longer valid.
                  </p>
                )}
              </article>
            ))}
          </div>

          {data.count > data.page_size && (
            <div className="mt-4 flex items-center justify-between text-xs">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage(value => value - 1)}
                className="flex items-center gap-1 text-primary disabled:opacity-40"
              >
                <ChevronLeft size={14} /> Previous
              </button>

              <span>
                Page {page} of{" "}
                {Math.ceil(data.count / data.page_size)}
              </span>

              <button
                type="button"
                disabled={page * data.page_size >= data.count}
                onClick={() => setPage(value => value + 1)}
                className="flex items-center gap-1 text-primary disabled:opacity-40"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
