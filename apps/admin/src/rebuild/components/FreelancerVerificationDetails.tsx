import { useEffect, useState } from "react";
import { ShieldCheck, FileText, Download } from "lucide-react";
import { request } from "../data/liveAccount";

interface Verification {
  user_id: string;
  profile_completed: boolean;
  phone: string;
  has_profile_photo: boolean;
  has_government_id: boolean;
  has_address_document: boolean;
  identity_verification_status: string;
  revision: string;
  can_decide: boolean;
  history: {status: string; reason: string; created_at: string; administrator_snapshot: string}[];
}

type DocumentKind = "government-id" | "address";

export default function FreelancerVerificationDetails({
  userId,
}: {
  userId: string;
}) {
  const [data, setData] = useState<Verification | null>(null);
  const [error, setError] = useState(false);
  const [revision, setRevision] = useState(0);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [decisionError, setDecisionError] = useState("");
  async function decide(status: string) {
    if (!data || busy || !reason.trim() || !window.confirm(`Record ${status} decision?`)) return;
    setBusy(true); setDecisionError("");
    try {
      await request(`/api/v1/admin/freelancers/${encodeURIComponent(userId)}/verification/`, {method: "POST", body: JSON.stringify({status, reason: reason.trim(), revision: data.revision})});
      setReason(""); setRevision(v => v + 1);
    } catch { setDecisionError("Decision failed. Refresh and review the documents again."); }
    finally { setBusy(false); }
  }

  useEffect(() => {
    const controller = new AbortController();

    setData(null);
    setError(false);

    request<Verification>(
      `/api/v1/admin/freelancers/${encodeURIComponent(userId)}/verification/`,
      { signal: controller.signal }
    ).then(result => {
      if (controller.signal.aborted) return;

      if (
        result.user_id !== userId ||
        typeof result.has_government_id !== "boolean" ||
        typeof result.has_address_document !== "boolean" ||
        typeof result.profile_completed !== "boolean"
      ) {
        throw new Error("Invalid verification record");
      }

      setData(result);
    }).catch(() => {
      if (!controller.signal.aborted) setError(true);
    });

    return () => controller.abort();
  }, [userId, revision]);

  if (error) return (
    <section className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
      <p className="font-medium">Verification information unavailable</p>
      <p className="mt-1 text-xs text-gray-600">
        The freelancer may not have completed verification setup,
        or access may be restricted.
      </p>
      <button type="button"
        onClick={() => setRevision(v => v + 1)}
        className="mt-3 font-medium text-purple-700">
        Try again
      </button>
    </section>
  );

  if (!data) return (
    <div role="status"
      className="mt-5 animate-pulse rounded-xl bg-gray-100 p-5">
      Loading verification information...
    </div>
  );

  const documents: {
    kind: DocumentKind;
    label: string;
    available: boolean;
  }[] = [
    {
      kind: "government-id",
      label: "Government-issued ID",
      available: data.has_government_id,
    },
    {
      kind: "address",
      label: "Proof of address",
      available: data.has_address_document,
    },
  ];

  return (
    <section className="mt-6 space-y-4 border-t border-gray-200 pt-5">
      <div className="flex items-center gap-2">
        <ShieldCheck size={20} className="text-purple-700" />
        <h3 className="font-semibold">Freelancer identity verification</h3>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="font-medium text-amber-800">
          {data.identity_verification_status === "not_verified"
            ? "Identity not verified"
            : data.identity_verification_status === "verified" ? "Identity verified by administrator" : data.identity_verification_status === "pending" ? "Pending administrator review" : "Identity rejected"}
        </p>
        <p className="mt-1 text-xs text-amber-700">
          Submitted documents do not constitute identity approval.
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3">
        {[
          ["Phone number", data.phone || "Not provided"],
          ["Profile setup", data.profile_completed ? "Completed" : "Incomplete"],
          ["Profile photograph", data.has_profile_photo ? "Submitted" : "Not submitted"],
          ["Documents submitted", `${documents.filter(d => d.available).length} of 2`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg bg-gray-50 p-3">
            <dt className="text-xs text-gray-500">{label}</dt>
            <dd className="mt-1 font-medium break-words">{value}</dd>
          </div>
        ))}
      </dl>

      <h4 className="font-medium">Verification documents</h4>

      {documents.map(document => (
        <div key={document.kind}
          className="flex items-center gap-3 rounded-xl border border-gray-200 p-3">
          <div className="rounded-lg bg-purple-50 p-2.5 text-purple-700">
            <FileText size={20} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="font-medium">{document.label}</p>
            <p className="mt-1 text-xs text-gray-500">
              {document.available ? "Submitted privately" : "Not submitted"}
            </p>
          </div>

          <FreelancerDocumentDownload
            userId={userId}
            kind={document.kind}
            available={document.available}
          />
        </div>
      ))}


      {!data.can_decide && (
        <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
          You can review this record, but only an authorised superadmin can record a decision.
        </p>
      )}

      {data.can_decide && (!data.profile_completed || !data.has_government_id || !data.has_address_document) && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Approval requires a completed profile, government-issued ID and proof of address.
        </p>
      )}

      {data.can_decide && <div className="space-y-3 rounded-xl border p-4">
        <h4 className="font-semibold">Review decision</h4>
        <label className="block text-sm">Review reason (required)<textarea placeholder="Record the reason for your decision..." className="mt-1 w-full rounded-lg border p-2" maxLength={1000} value={reason} onChange={e => setReason(e.target.value)} /></label>
        <div className="flex flex-wrap gap-2">
          {[["verified", "Approve"], ["rejected", "Reject"], ["not_verified", "Reset review"]].map(([status, label]) => <button key={status} type="button" className={`nova-admin-decision-button decision-${status}`} disabled={busy || !reason.trim() || (status === "verified" && (!data.profile_completed || !data.has_government_id || !data.has_address_document))} onClick={() => decide(status)}>{label}</button>)}
        </div>
        {decisionError && <p role="alert" className="text-red-600 text-sm">{decisionError}</p>}
      </div>}
      {!!data.history?.length && <details><summary className="cursor-pointer font-medium">Decision history</summary>{data.history.map((item, index) => <div key={index} className="border-b py-2 text-sm"><strong>{item.status}</strong> · {new Date(item.created_at).toLocaleString()}<p>{item.reason}</p><p className="text-xs text-gray-500">Administrator: {item.administrator_snapshot}</p></div>)}</details>}
      <p className="text-xs text-gray-500">
        Documents are confidential and must only be accessed
        for authorized verification purposes.
      </p>
    </section>
  );
}

function FreelancerDocumentDownload({
  userId,
  kind,
  available,
}: {
  userId: string;
  kind: DocumentKind;
  available: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function download() {
    if (busy || !available) return;

    setBusy(true);
    setError(false);

    try {
      const { downloadFreelancerDocument } = await import(
        "../data/liveFreelancerDocuments"
      );

      await downloadFreelancerDocument(userId, kind);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="text-right">
      <button type="button"
        disabled={!available || busy}
        onClick={download}
        className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 px-3 py-2 text-xs font-medium text-purple-700 disabled:cursor-not-allowed disabled:opacity-40">
        <Download size={14} />
        {busy ? "Downloading..." : "Download"}
      </button>
      {error && (
        <p role="alert" className="mt-1 text-xs text-rose-600">
          Download failed. Try again.
        </p>
      )}
    </div>
  );
}
