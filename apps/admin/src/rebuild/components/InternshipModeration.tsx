import { useEffect, useState } from "react";
import { request } from "../data/liveAccount";

type Action = "approve" | "reject" | "close";

interface Details {
  statistics: Record<string, number> | null;
  moderation: {
    status: string;
    can_review: boolean;
    review_url: string | null;
  };
}

export default function InternshipModeration({
  id,
  onChanged,
}: {
  id: string;
  onChanged: () => void;
}) {
  const [data, setData] = useState<Details | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    request<Details>(
      `/api/v1/admin/learning/internship-catalogue/${encodeURIComponent(id)}/`,
      { signal: controller.signal }
    ).then(result => {
      if (!controller.signal.aborted) setData(result);
    }).catch(() => {
      if (!controller.signal.aborted) {
        setError("Unable to load internship moderation.");
      }
    });

    return () => controller.abort();
  }, [id]);

  async function submit() {
    if (!data || !action || busy) return;

    const expected =
      `/api/v1/learning/admin/internships/${encodeURIComponent(id)}/`;

    if (
      !data.moderation.can_review ||
      data.moderation.review_url !== expected
    ) {
      setError("Moderation permission or endpoint unavailable.");
      return;
    }

    if (action !== "approve" && !feedback.trim()) {
      setError("A reason is required.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      await request(expected, {
        method: "POST",
        body: JSON.stringify({
          action,
          feedback: feedback.trim(),
        }),
      });

      onChanged();
    } catch {
      setError(
        "Unable to complete the decision. Check listing status, employer eligibility and permissions."
      );
    } finally {
      setBusy(false);
    }
  }

  if (!data) {
    return (
      <p role="status" className="my-4 text-sm text-gray-500">
        {error || "Loading internship management..."}
      </p>
    );
  }

  const actions: Action[] =
    data.moderation.status === "pending"
      ? ["approve", "reject"]
      : data.moderation.status === "published"
        ? ["close"]
        : [];

  return (
    <section className="my-4 space-y-4">
      {data.statistics && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Object.entries(data.statistics).map(([label, count]) => (
            <div key={label} className="rounded-xl border bg-gray-50 p-3">
              <p className="text-xs text-gray-500">{label}</p>
              <p className="mt-1 text-xl font-semibold">{count}</p>
            </div>
          ))}
        </div>
      )}

      {data.moderation.can_review &&
        data.moderation.review_url &&
        actions.length > 0 && (
        <div className="rounded-xl border p-4">
          <h4 className="font-semibold">Listing moderation</h4>

          {!action ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {actions.map(item => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setAction(item)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium ${
                    item === "approve"
                      ? "bg-purple-700 text-white"
                      : "border border-red-200 text-red-700"
                  }`}
                >
                  {item === "approve"
                    ? "Approve listing"
                    : item === "reject"
                      ? "Reject listing"
                      : "Close listing"}
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <p className="text-sm">
                Confirm that you want to {action} this listing.
              </p>

              <label className="block text-sm font-medium">
                {action === "approve"
                  ? "Feedback (optional)"
                  : "Reason (required)"}

                <textarea
                  value={feedback}
                  onChange={event => setFeedback(event.target.value)}
                  maxLength={2000}
                  disabled={busy}
                  rows={4}
                  className="mt-2 w-full rounded-lg border p-3"
                />
              </label>

              <p className="text-xs text-gray-500">
                {feedback.length}/2000 characters
              </p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={
                    busy ||
                    (action !== "approve" && !feedback.trim())
                  }
                  onClick={() => void submit()}
                  className="rounded-lg bg-purple-700 px-4 py-2 text-sm text-white disabled:opacity-50"
                >
                  {busy ? "Submitting..." : `Confirm ${action}`}
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setAction(null);
                    setFeedback("");
                    setError("");
                  }}
                  className="rounded-lg border px-4 py-2 text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}
