import LearningCertificates from "./LearningCertificates";
import LearningMediaReview from "./LearningMediaReview";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAdminSession } from "../auth/adminAuth";
import {
  adminLearningApi as api,
  type VerificationKind,
  type TutorDecision,
  type PublicationDecision,
} from "../services/adminLearningApi";

type Mode = "tutors" | "courses" | "paths";

type Row = {
  id: string | number;
  title?: string;
  first_name?: string;
  last_name?: string;
  professional_title?: string;
  status: string;
  submitted_at?: string;
};

type DocumentRecord = {
  id: number;
  kind: string;
  document_type?: string;
  content_type: string;
  size: number;
};

const button =
  "rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:opacity-50";

const primary =
  "rounded-lg bg-[#8700D4] px-4 py-2 text-sm text-white disabled:opacity-50";

const label = (value: string) =>
  value.replace(/_/g, " ");

function ExistingLearningManagement() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("tutors");
  const [status, setStatus] = useState("submitted");
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [rows, setRows] = useState<Row[]>([]);
  const [selected, setSelected] = useState<Row | null>(null);
  const [detail, setDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [revision, setRevision] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [reason, setReason] = useState("");
  const [accessed, setAccessed] = useState<number[]>([]);
  const [checked, setChecked] = useState<number[]>([]);
  const [mediaReady, setMediaReady] = useState(false);
  const lock = useRef(false);

  function fail(error: unknown) {
    if (!getAdminSession()?.accessToken) {
      navigate("/sign-in", { replace: true });
      return;
    }

    setError(
      error instanceof Error
        ? error.message
        : "Request failed."
    );
  }

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setRows([]);
    setError("");

    const request = mode === "tutors"
      ? api.tutorApplications(status, page, controller.signal)
      : api.publications(mode, "under_review", page, controller.signal);

    request.then(result => {
      if (controller.signal.aborted) return;
      setRows(result.results);
      setCount(result.count);
    }).catch(error => {
      if (!controller.signal.aborted) fail(error);
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });

    return () => controller.abort();
  }, [mode, status, page, revision]);

  useEffect(() => {
    setMediaReady(false);
    setDetail(null);
    setAccessed([]);
    setChecked([]);
    setReason("");
    setFeedback("");

    if (!selected) return;

    const controller = new AbortController();

    const request = mode === "tutors"
      ? api.tutorApplication(Number(selected.id), controller.signal)
      : api.publication(mode, String(selected.id), controller.signal);

    request.then(result => {
      if (!controller.signal.aborted) setDetail(result);
    }).catch(error => {
      if (!controller.signal.aborted) fail(error);
    });

    return () => controller.abort();
  }, [selected, mode, revision]);

  function changeMode(next: Mode) {
    setSelected(null);
    setDetail(null);
    setNotice("");
    setPage(1);
    setMode(next);
  }

  async function action(work: () => Promise<void>) {
    if (lock.current) return;

    lock.current = true;
    setBusy(true);
    setError("");
    setNotice("");

    try {
      await work();
    } catch (error) {
      fail(error);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  async function download(doc: DocumentRecord) {
    if (!selected) return;

    if (!window.confirm(
      "This is a confidential document. Use an authorized device and remove local copies after review."
    )) return;

    await action(async () => {
      const blob = await api.tutorDocument(
        Number(selected.id), doc.id
      );

      const extension = doc.content_type === "application/pdf"
        ? "pdf"
        : doc.content_type === "image/png"
          ? "png"
          : "jpg";

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `verification-${doc.id}.${extension}`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      setAccessed(previous =>
        [...new Set([...previous, doc.id])]
      );

      setNotice("Document retrieved. Inspect it before recording verification.");
    });
  }

  async function verify(kind: VerificationKind, verified: boolean) {
    if (!selected || !detail) return;

    const documents: DocumentRecord[] = detail.documents;

    const ids = documents
      .filter(doc => doc.kind === kind && checked.includes(doc.id))
      .map(doc => doc.id);

    if (!ids.length || reason.trim().length < 10) {
      setError("Select reviewed documents and provide a reason of at least 10 characters.");
      return;
    }

    if (!window.confirm(
      `Record ${label(kind)} as ${verified ? "verified" : "not verified"}?`
    )) return;

    await action(async () => {
      const application = await api.verifyTutor(
        Number(selected.id), kind, verified, ids, reason.trim()
      );

      setDetail((previous: any) => ({
        ...previous,
        application,
      }));

      setChecked([]);
      setReason("");
      setNotice("Verification decision recorded.");
    });
  }

  async function review(
    decision: TutorDecision | PublicationDecision
  ) {
    if (!selected) return;

    if (
      decision !== "approved" &&
      decision !== "published" &&
      !feedback.trim()
    ) {
      setError("Provide feedback for this decision.");
      return;
    }

    if (!window.confirm(`Confirm decision: ${label(decision)}?`)) return;

    await action(async () => {
      if (mode === "tutors") {
        await api.reviewTutor(
          Number(selected.id),
          decision as TutorDecision,
          feedback.trim()
        );
      } else {
        await api.reviewPublication(
          mode,
          String(selected.id),
          decision as PublicationDecision,
          feedback.trim()
        );
      }

      setSelected(null);
      setDetail(null);
      setRevision(value => value + 1);
      setNotice("Review decision saved successfully.");
    });
  }

  const application = detail?.application;

  const canApprove =
    application?.status === "submitted" &&
    application?.identity_verified &&
    (
      application?.verification_method === "identity" ||
      (
        application?.verification_method === "professional" &&
        application?.professional_verified
      )
    );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Learning Management</h1>
        <p className="mt-1 text-sm text-gray-500">
          Review Tutor applications and Learning content.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {([
          ["tutors", "Tutor Applications"],
          ["courses", "Courses"],
          ["paths", "Learning Paths"],
        ] as const).map(([value, title]) => (
          <button
            key={value}
            disabled={busy}
            onClick={() => changeMode(value)}
            className={mode === value ? primary : button}
          >
            {title}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div role="status" className="rounded-lg border border-green-200 p-4 text-sm text-green-700">
          {notice}
        </div>
      )}

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-semibold">
            {mode === "tutors" ? "Applications" : "Publication queue"}
            {" "}({count})
          </h2>

          {mode === "tutors" && (
            <select
              disabled={busy}
              value={status}
              className={button}
              onChange={event => {
                setSelected(null);
                setPage(1);
                setStatus(event.target.value);
              }}
            >
              {["submitted", "approved", "corrections_required", "rejected"].map(value => (
                <option key={value} value={value}>
                  {label(value)}
                </option>
              ))}
            </select>
          )}

          <button
            className={button}
            disabled={busy || loading}
            onClick={() => setRevision(value => value + 1)}
          >
            Refresh
          </button>
        </div>

        {loading ? <p>Loading...</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-gray-500">
                  <th className="p-3">Name / Title</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Submitted</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(row => (
                  <tr key={row.id} className="border-b">
                    <td className="p-3">
                      {row.title || `${row.first_name || ""} ${row.last_name || ""}`}
                      {row.professional_title && (
                        <p className="text-xs text-gray-500">{row.professional_title}</p>
                      )}
                    </td>
                    <td className="p-3">{label(row.status)}</td>
                    <td className="p-3">
                      {row.submitted_at
                        ? new Date(row.submitted_at).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="p-3">
                      <button
                        className={button}
                        disabled={busy}
                        onClick={() => {
                          setDetail(null);
                          setMediaReady(false);
                          setSelected(row);
                        }}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!rows.length && (
              <p className="py-10 text-center text-gray-500">
                No records found.
              </p>
            )}
          </div>
        )}

        <div className="mt-4 flex items-center justify-end gap-3">
          <button
            className={button}
            disabled={page === 1 || busy || loading}
            onClick={() => {
              setSelected(null);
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
              setSelected(null);
              setPage(value => value + 1);
            }}
          >
            Next
          </button>
        </div>
      </section>

      {selected && (
        <section className="space-y-5 rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Review details</h2>
            <button
              className={button}
              disabled={busy}
              onClick={() => setSelected(null)}
            >
              Close
            </button>
          </div>

          {!detail ? <p>Loading details...</p> : mode === "tutors" ? (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                {[
                  ["Name", `${application.first_name} ${application.last_name}`],
                  ["Professional title", application.professional_title],
                  ["Experience", application.years_of_experience],
                  ["Organization", application.current_organization],
                  ["Location", application.location],
                  ["Phone", application.phone_number],
                  ["Portfolio", application.portfolio_url],
                  ["Subjects", application.subject_ids?.join(", ")],
                  ["Verification method", application.verification_method],
                  ["Status", label(application.status)],
                  ["Identity verified", application.identity_verified ? "Yes" : "No"],
                  ["Professional verified", application.professional_verified ? "Yes" : "No"],
                ].map(([name, value]) => (
                  <div key={name}>
                    <p className="text-xs text-gray-500">{name}</p>
                    <p className="break-words text-sm">{value || "—"}</p>
                  </div>
                ))}
              </div>

              <p className="whitespace-pre-wrap text-sm">{application.biography}</p>

              <h3 className="font-semibold">Supporting documents</h3>

              {(detail.documents as DocumentRecord[]).map(doc => (
                <div key={doc.id} className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
                  <div className="flex-1 text-sm">
                    {label(doc.kind)} — {doc.document_type || doc.content_type}
                  </div>

                  <button
                    className={button}
                    disabled={busy}
                    onClick={() => download(doc)}
                  >
                    Download for review
                  </button>

                  {application.status === "submitted" &&
                    doc.kind !== "profile_photo" && (
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          disabled={busy || !accessed.includes(doc.id)}
                          checked={checked.includes(doc.id)}
                          onChange={event => setChecked(previous =>
                            event.target.checked
                              ? [...previous, doc.id]
                              : previous.filter(id => id !== doc.id)
                          )}
                        />
                        Reviewed
                      </label>
                    )}
                </div>
              ))}

              {!detail.documents.length && <p>No documents submitted.</p>}

              {application.status === "submitted" && (
                <>
                  <textarea
                    className="w-full rounded-lg border p-3 text-sm"
                    placeholder="Verification reason. Do not enter document numbers or sensitive identifiers."
                    value={reason}
                    disabled={busy}
                    maxLength={3000}
                    onChange={event => setReason(event.target.value)}
                  />

                  <div className="flex flex-wrap gap-2">
                    <button className={primary} disabled={busy} onClick={() => verify("identity", true)}>
                      Verify identity
                    </button>
                    <button className={button} disabled={busy} onClick={() => verify("identity", false)}>
                      Identity not verified
                    </button>

                    {application.verification_method === "professional" && (
                      <>
                        <button className={primary} disabled={busy} onClick={() => verify("professional", true)}>
                          Verify professional credentials
                        </button>
                        <button className={button} disabled={busy} onClick={() => verify("professional", false)}>
                          Professional credentials not verified
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              <h3 className="font-semibold">
                {detail.item.title || detail.item.name}
              </h3>

              <p className="whitespace-pre-wrap text-sm">
                {detail.item.description}
              </p>

              <div className="grid gap-3 md:grid-cols-2 text-sm">
                {Object.entries(detail.item)
                  .filter(([key, value]) =>
                    key !== "description" &&
                    key !== "id" &&
                    ["string", "number", "boolean"].includes(typeof value)
                  )
                  .map(([key, value]) => (
                    <div key={key} className="break-words">
                      <p className="text-xs text-gray-500">{label(key)}</p>
                      <p>{String(value)}</p>
                    </div>
                  ))}
              </div>

              {mode === "courses" &&
                String(detail.item.id) === String(selected.id) && (
                  <LearningMediaReview
                    key={String(selected.id)}
                    courseId={String(selected.id)}
                    disabled={busy}
                    onReady={setMediaReady}
                  />
              )}

              {[
                ["Curriculum", detail.curriculum],
                ["Assessments", detail.assessments],
                ["Learning journey", detail.journey],
              ].filter(([, value]) => value != null).map(([title, value]) => (
                <details key={String(title)} className="rounded-lg border p-4">
                  <summary className="cursor-pointer font-medium">{String(title)}</summary>
                  <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap break-words text-xs">
                    {JSON.stringify(value, null, 2)}
                  </pre>
                </details>
              ))}
            </>
          )}

          {detail && (
            mode === "tutors"
              ? application?.status === "submitted"
              : detail.item?.status === "under_review"
          ) && (
            <div className="space-y-3 border-t pt-5">
              <textarea
                className="w-full rounded-lg border p-3 text-sm"
                placeholder="Review feedback"
                value={feedback}
                maxLength={3000}
                disabled={busy}
                onChange={event => setFeedback(event.target.value)}
              />

              <div className="flex flex-wrap gap-3">
                <button
                  className={primary}
                  disabled={
                    busy ||
                    (mode === "tutors" && !canApprove) ||
                    (mode === "courses" && (
                      !mediaReady ||
                      String(detail.item.id) !== String(selected.id)
                    ))
                  }
                  onClick={() => review(mode === "tutors" ? "approved" : "published")}
                >
                  {mode === "tutors" ? "Approve Tutor" : "Publish"}
                </button>

                <button
                  className={button}
                  disabled={busy || !feedback.trim()}
                  onClick={() => review("corrections_required")}
                >
                  Request corrections
                </button>

                <button
                  className={`${button} text-red-700`}
                  disabled={busy || !feedback.trim()}
                  onClick={() => review("rejected")}
                >
                  Reject
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}


export default function LearningManagement() {
  const [certificates, setCertificates] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3">
        <button
          className={!certificates ? primary : button}
          onClick={() => setCertificates(false)}
        >
          Learning reviews
        </button>
        <button
          className={certificates ? primary : button}
          onClick={() => setCertificates(true)}
        >
          Certificates
        </button>
      </div>

      {certificates ? (
        <>
          <h1 className="text-2xl font-semibold">
            Learning Certificate Management
          </h1>
          <LearningCertificates />
        </>
      ) : (
        <ExistingLearningManagement />
      )}
    </div>
  );
}
