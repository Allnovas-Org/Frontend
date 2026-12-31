import { AllnovaSignatureArrow as ArrowRight } from "../../../../../../shared/ui/AllnovaArrows";
import { LoadingSkeleton } from '../../../shared/components/LoadingSkeleton'
import { StudentLessonMedia } from "./StudentLessonMedia";
import { useEffect, useRef, useState } from "react";

import { ArrowLeft, Check, Download, ExternalLink } from "lucide-react";

import {
  studentLessonsApi,
  type StudentLessonRecord,
  type LessonResource,
} from "../../../shared/api/studentLessons";

interface Props {
  courseId: string;
  lessonId: string;
  onClose: () => void;
  completed?: boolean;
  progressLoading?: boolean;
  progressSaving?: boolean;
  progressError?: string;
  canComplete?: boolean;
  nextLessonId?: string | null;
  onComplete?: () => Promise<void>;
  onNextLesson?: (lessonId: string) => void;
  onRetryProgress?: () => void;
}

function safeLink(value: string) {
  try {
    const url = new URL(value);

    return (
      ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

export function StudentLessonContent({
  courseId,
  lessonId,
  onClose,
  completed = false,
  progressLoading = false,
  progressSaving = false,
  progressError = "",
  canComplete = false,
  nextLessonId,
  onComplete,
  onNextLesson,
  onRetryProgress,
}: Props) {
  const [lesson, setLesson] =
    useState<StudentLessonRecord | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [downloading, setDownloading] = useState("");
  const [downloadError, setDownloadError] = useState("");

  const downloadController =
    useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    setLesson(null);

    studentLessonsApi.get(
      courseId,
      lessonId,
      controller.signal,
    ).then(record => {
      if (controller.signal.aborted) return;

      setLesson(record);
      setLoading(false);
    }).catch(cause => {
      if (controller.signal.aborted) return;

      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to load this lesson.",
      );

      setLoading(false);
    });

    return () => {
      controller.abort();
      downloadController.current?.abort();
    };
  }, [courseId, lessonId, attempt]);

  async function download(resource: LessonResource) {
    if (downloadController.current) return;

    const controller = new AbortController();

    downloadController.current = controller;

    setDownloading(resource.id);
    setDownloadError("");

    try {
      await studentLessonsApi.downloadResource(
        courseId,
        lessonId,
        resource,
        controller.signal,
      );
    } catch (cause) {
      if (!controller.signal.aborted) {
        setDownloadError(
          cause instanceof Error
            ? cause.message
            : "Unable to download this resource.",
        );
      }
    } finally {
      if (downloadController.current === controller) {
        downloadController.current = null;

        if (!controller.signal.aborted) {
          setDownloading("");
        }
      }
    }
  }

  return (
    <section className="mt-5 rounded-2xl border border-gray-200 bg-white p-5">
      <button
        type="button"
        onClick={onClose}
        className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#7800B3]"
      >
        <ArrowLeft size={16} />
        Back to curriculum
      </button>

      {loading && (
        <LoadingSkeleton kind="detail" label="Loading lesson..." />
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

      {lesson && (
        <>
          <p className="text-xs font-medium text-[#7800B3]">
            {lesson.module_title}
          </p>

          <h2 className="mt-2 text-xl font-bold text-gray-900">
            {lesson.title}
          </h2>

          <p className="mt-2 text-xs text-gray-500">
            {lesson.kind} · {lesson.minutes} min
            {!lesson.enrolled && " · Free preview"}
          </p>

          {lesson.media && (
            <StudentLessonMedia
              key={`${lesson.id}:${lesson.media.id}`}
              courseId={courseId}
              lessonId={lesson.id}
              media={lesson.media}
            />
          )}

          <div className="mt-5 whitespace-pre-wrap break-words text-sm leading-7 text-gray-700">
            {lesson.body || "No lesson instructions available."}
          </div>

          {lesson.external_links.some(link => safeLink(link.url)) && (
            <div className="mt-6 border-t border-gray-100 pt-4">
              <h3 className="font-semibold text-gray-900">
                External links
              </h3>

              <div className="mt-3 space-y-3">
                {lesson.external_links
                  .filter(link => safeLink(link.url))
                  .map((link, index) => (
                    <a
                      key={`${index}:${link.url}`}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 break-all text-sm text-[#7800B3]"
                    >
                      <ExternalLink size={14} />
                      {link.label || link.url}
                    </a>
                  ))}
              </div>
            </div>
          )}

          {lesson.enrolled && lesson.resources.length > 0 && (
            <div className="mt-6 border-t border-gray-100 pt-4">
              <h3 className="font-semibold text-gray-900">
                Lesson resources
              </h3>

              <div className="mt-3 space-y-2">
                {lesson.resources.map(resource => (
                  <button
                    key={resource.id}
                    type="button"
                    disabled={Boolean(downloading)}
                    onClick={() => void download(resource)}
                    className="flex w-full items-center gap-3 rounded-lg border border-gray-200 px-3 py-3 text-left text-sm text-gray-700"
                  >
                    <Download size={16} />

                    <span className="min-w-0 flex-1 break-all">
                      {resource.original_name}
                    </span>

                    <span className="text-xs text-gray-500">
                      {downloading === resource.id
                        ? "Downloading..."
                        : `${Math.ceil(resource.size / 1024)} KB`}
                    </span>
                  </button>
                ))}
              </div>

              {downloadError && (
                <p role="alert" className="mt-3 text-sm text-gray-600">
                  {downloadError}
                </p>
              )}
            </div>
          )}

          {lesson.enrolled && (
            <div className="mt-6 border-t border-gray-100 pt-4">
              {progressLoading ? (
                <LoadingSkeleton kind="compact" label="Loading your progress..." />
              ) : completed ? (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                    <Check size={17} />
                    Lesson completed
                  </span>

                  {nextLessonId && onNextLesson && (
                    <button
                      type="button"
                      onClick={() => onNextLesson(nextLessonId)}
                      className="flex items-center gap-2 rounded-lg bg-[#7800B3] px-4 py-2.5 text-sm font-semibold text-white"
                    >
                      Continue learning
                      <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!canComplete || progressSaving || !onComplete}
                  onClick={() => void onComplete?.()}
                  className="flex items-center gap-2 rounded-lg bg-[#7800B3] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  <Check size={16} />
                  {progressSaving
                    ? "Saving progress..."
                    : "Mark as completed"}
                </button>
              )}

              {progressError && (
                <div role="alert" className="mt-3 text-sm text-gray-600">
                  {progressError}
                  {onRetryProgress && (
                    <button
                      type="button"
                      disabled={progressSaving}
                      onClick={onRetryProgress}
                      className="ml-2 font-semibold text-[#7800B3]"
                    >
                      Refresh progress
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {!lesson.enrolled && (
            <p className="mt-6 text-sm text-gray-500">
              Enroll in this course to access protected lessons
              and downloadable resources.
            </p>
          )}
        </>
      )}
    </section>
  );
}
