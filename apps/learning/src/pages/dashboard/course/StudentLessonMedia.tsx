import { LoadingSkeleton } from '../../../shared/components/LoadingSkeleton'
import { useEffect, useState } from "react";
import { Download } from "lucide-react";

import {
  studentLessonsApi,
  type LessonMedia,
} from "../../../shared/api/studentLessons";

interface Props {
  courseId: string;
  lessonId: string;
  media: LessonMedia;
}

export function StudentLessonMedia({
  courseId,
  lessonId,
  media,
}: Props) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = "";

    setUrl("");
    setLoading(true);
    setError("");

    studentLessonsApi.loadMedia(
      courseId,
      lessonId,
      media,
      controller.signal,
    ).then(blob => {
      if (controller.signal.aborted) return;

      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
      setLoading(false);
    }).catch(cause => {
      if (controller.signal.aborted) return;

      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to load lesson media.",
      );

      setLoading(false);
    });

    return () => {
      controller.abort();

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [
    courseId,
    lessonId,
    media.id,
    media.kind,
    media.content_type,
    media.size,
    attempt,
  ]);

  return (
    <div className="mt-5">
      {loading && (
        <LoadingSkeleton kind="detail" label="Loading lesson media..." />
      )}

      {error && (
        <div role="alert">
          <p className="text-sm text-gray-600">{error}</p>

          <button
            type="button"
            onClick={() => setAttempt(value => value + 1)}
            className="mt-3 text-sm font-semibold text-[#7800B3]"
          >
            Try again
          </button>
        </div>
      )}

      {url && !error && media.kind === "video" && (
        <video
          src={url}
          controls
          playsInline
          preload="metadata"
          className="w-full rounded-lg bg-black"
          onError={() => setError(
            "This video could not be played by your browser."
          )}
        />
      )}

      {url && !error && media.kind === "pdf" && (
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="break-all text-sm text-gray-700">
            {media.original_name}
          </p>

          <a
            href={url}
            download="learning-lesson.pdf"
            className="mt-3 flex items-center gap-2 text-sm font-semibold text-[#7800B3]"
          >
            <Download size={16} />
            Download lesson PDF
          </a>
        </div>
      )}
    </div>
  );
}
