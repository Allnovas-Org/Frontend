import { useEffect, useState, useRef } from "react";

import {
  adminLearningApi as api,
} from "../services/adminLearningApi";

type MediaRow = {
  lesson_id: string;
  lesson_title: string;
  lesson_kind: string;
  media: {
    id: string;
    kind: "video" | "pdf";
    original_name: string;
    content_type: string;
    size: number;
  } | null;
};

interface Props {
  courseId: string;
  disabled: boolean;
  onReady: (ready: boolean) => void;
}

const button =
  "rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:opacity-50";

export default function LearningMediaReview({
  courseId,
  disabled,
  onReady,
}: Props) {
  const [rows, setRows] = useState<MediaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [reviewed, setReviewed] = useState<string[]>([]);
  const [accessed, setAccessed] = useState<string[]>([]);
  const [revision, setRevision] = useState(0);

  const active = useRef<AbortController | null>(null);
  const lock = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    setRows([]);
    setReviewed([]);
    setAccessed([]);

    api.publicationMedia(
      courseId, controller.signal
    ).then(result => {
      if (controller.signal.aborted) return;

      if (!Array.isArray(result.results)) {
        throw new Error("Invalid media review response.");
      }

      setRows(result.results);
    }).catch(cause => {
      if (!controller.signal.aborted) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to load media."
        );
      }
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });

    return () => {
      controller.abort();
      active.current?.abort();
    };
  }, [courseId, revision]);

  useEffect(() => {
    onReady(
      !loading &&
      !error &&
      !busy &&
      rows.every(row =>
        row.media !== null &&
        reviewed.includes(row.media.id)
      )
    );
  }, [rows, loading, error, busy, reviewed, onReady]);

  async function download(row: MediaRow) {
    if (!row.media || lock.current) return;

    lock.current = true;

    const controller = new AbortController();
    active.current = controller;

    setBusy(row.lesson_id);
    setError("");

    try {
      const blob = await api.publicationMediaFile(
        courseId,
        row.lesson_id,
        row.media.content_type,
        row.media.size,
        controller.signal,
      );

      if (controller.signal.aborted) return;

      const extension =
        row.media.content_type === "application/pdf"
          ? "pdf"
          : row.media.content_type === "video/webm"
            ? "webm"
            : "mp4";

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `lesson-review.${extension}`;

      document.body.appendChild(link);

      try {
        link.click();
      } finally {
        link.remove();
        window.setTimeout(
          () => URL.revokeObjectURL(url), 1000
        );
      }

      setAccessed(previous =>
        [...new Set([...previous, row.media!.id])]
      );
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to retrieve lesson media."
        );
      }
    } finally {
      lock.current = false;
      active.current = null;

      if (!controller.signal.aborted) {
        setBusy("");
      }
    }
  }

  async function confirmReview(row: MediaRow) {
    if (
      !row.media ||
      lock.current ||
      !accessed.includes(row.media.id)
    ) return;

    if (!window.confirm(
      "Confirm that you have inspected this lesson media?"
    )) return;

    lock.current = true;

    const controller = new AbortController();
    active.current = controller;

    setBusy(row.lesson_id);
    setError("");

    try {
      const result = await api.confirmPublicationMedia(
        courseId,
        row.lesson_id,
        controller.signal,
      );

      if (controller.signal.aborted) return;

      if (
        result.confirmed !== true ||
        result.media_id !== row.media.id
      ) {
        throw new Error("Media confirmation could not be verified.");
      }

      setReviewed(previous =>
        [...new Set([...previous, row.media!.id])]
      );
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to confirm media review."
        );
      }
    } finally {
      lock.current = false;
      active.current = null;

      if (!controller.signal.aborted) {
        setBusy("");
      }
    }
  }

  return (
    <section className="space-y-3 border-t pt-4">
      <h3 className="font-semibold">Lesson media review</h3>

      {loading && <p>Loading lesson media...</p>}

      {error && (
        <div role="alert" className="text-sm text-red-700">
          <p>{error}</p>
          <button
            className={button}
            disabled={disabled || Boolean(busy)}
            onClick={() => setRevision(value => value + 1)}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && !rows.length && (
        <p className="text-sm text-gray-500">
          No Video or PDF lessons require review.
        </p>
      )}

      {rows.map(row => (
        <div
          key={row.lesson_id}
          className="flex flex-wrap items-center gap-3 rounded-lg border p-3"
        >
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-medium">{row.lesson_title}</p>

            <p className="break-all text-gray-500">
              {row.media
                ? row.media.original_name
                : "Required media is missing or invalid."}
            </p>
          </div>

          {row.media && (
            <>
              <button
                className={button}
                disabled={disabled || Boolean(busy)}
                onClick={() => void download(row)}
              >
                {busy === row.lesson_id
                  ? "Retrieving..."
                  : "Download for review"}
              </button>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  disabled={
                    disabled ||
                    Boolean(busy) ||
                    !accessed.includes(row.media.id) ||
                    reviewed.includes(row.media.id)
                  }
                  checked={reviewed.includes(row.media.id)}
                  onChange={event => {
                    if (event.target.checked) {
                      void confirmReview(row);
                    }
                  }}
                />
                Reviewed
              </label>
            </>
          )}
        </div>
      ))}
    </section>
  );
}
