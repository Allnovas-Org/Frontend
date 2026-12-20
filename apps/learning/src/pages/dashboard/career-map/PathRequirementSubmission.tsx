import { useRef, useState } from "react";
import {
  pathSubmissionsApi,
  type PathRequirement,
  type SubmissionPayload,
} from "../../../shared/api/pathSubmissions";

interface Props {
  pathId: string;
  requirement: PathRequirement;
  onSubmitted: () => void;
}

const statusLabels: Record<string, string> = {
  pending: "Not submitted",
  pending_review: "Awaiting Tutor review",
  approved: "Approved",
  corrections_required: "Corrections required",
  not_required: "Not required",
};

export function PathRequirementSubmission({
  pathId,
  requirement,
  onSubmitted,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const [response, setResponse] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const writeLock = useRef(false);
  const previousPayload = useRef<SubmissionPayload | null>(null);

  async function submit() {
    if (
      writeLock.current ||
      !requirement.can_submit ||
      (!response.trim() && !url.trim())
    ) return;

    const written = response.trim();
    const projectUrl = url.trim();

    if (projectUrl) {
      try {
        const parsed = new URL(projectUrl);

        if (
          parsed.protocol !== "https:" ||
          parsed.username ||
          parsed.password
        ) throw new Error();
      } catch {
        setError("Enter a valid HTTPS project link.");
        return;
      }
    }

    if (!window.confirm(
      "Submit this work for Tutor review?"
    )) return;

    const previous = previousPayload.current;

    const payload: SubmissionPayload =
      previous &&
      previous.requirement_key === requirement.key &&
      previous.written_response === written &&
      previous.project_url === projectUrl
        ? previous
        : {
            submission_id: crypto.randomUUID(),
            requirement_key: requirement.key,
            written_response: written,
            project_url: projectUrl,
          };

    previousPayload.current = payload;

    writeLock.current = true;
    setBusy(true);
    setError("");

    try {
      await pathSubmissionsApi.submit(pathId, payload);

      setResponse("");
      setUrl("");
      setExpanded(false);
      previousPayload.current = null;

      onSubmitted();
    } catch (failure: unknown) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Unable to submit your work."
      );
    } finally {
      writeLock.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="mt-3 rounded-lg border border-gray-200 bg-white p-3">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="font-medium text-gray-800">
          {requirement.title}
        </span>

        <span className={
          requirement.status === "approved"
            ? "text-emerald-600"
            : "text-gray-500"
        }>
          {statusLabels[requirement.status] ?? requirement.status}
        </span>
      </div>

      {requirement.feedback && (
        <div className="mt-3 text-xs text-gray-600">
          <strong>Tutor feedback</strong>
          <p className="mt-1 whitespace-pre-wrap break-words">
            {requirement.feedback}
          </p>
        </div>
      )}

      {requirement.attempt_limit_reached &&
        requirement.status === "corrections_required" && (
          <p className="mt-3 text-xs text-gray-500">
            Submission limit reached ({requirement.attempt_count}/
            {requirement.attempt_limit} attempts).
          </p>
        )}

      {requirement.can_submit && !expanded && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="mt-3 text-xs font-semibold text-primary"
        >
          {requirement.status === "corrections_required"
            ? "Resubmit work"
            : "Submit work"}
        </button>
      )}

      {expanded && requirement.can_submit && (
        <form
          className="mt-3 space-y-3"
          onSubmit={event => {
            event.preventDefault();
            void submit();
          }}
        >
          <label className="block text-xs text-gray-600">
            Written response
            <textarea
              value={response}
              onChange={event => setResponse(event.target.value)}
              disabled={busy}
              maxLength={20000}
              rows={5}
              className="mt-1 w-full rounded-md border border-gray-200 p-2 text-sm"
              placeholder="Describe your completed work..."
            />
          </label>

          <label className="block text-xs text-gray-600">
            Project link (optional)
            <input
              type="url"
              value={url}
              onChange={event => setUrl(event.target.value)}
              disabled={busy}
              maxLength={2000}
              placeholder="https://..."
              className="mt-1 w-full rounded-md border border-gray-200 p-2 text-sm"
            />
          </label>

          <p className="text-xs text-gray-500">
            Provide a written response or an accessible HTTPS
            project link. Do not include passwords or private credentials.
          </p>

          {error && (
            <p role="alert" className="text-xs text-red-600">
              {error}
            </p>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={busy || (!response.trim() && !url.trim())}
              className="rounded-md bg-primary px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              {busy ? "Submitting..." : "Submit for review"}
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => setExpanded(false)}
              className="text-xs text-gray-500"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
