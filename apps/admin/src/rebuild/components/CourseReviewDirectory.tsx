import { useEffect, useState } from "react";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import { request } from "../data/liveAccount";

interface Review {
  id: string;
  course_id: string | null;
  course_title: string | null;
  rating: number;
  body: string;
  reply: string;
  created_at: string;
  replied_at: string | null;
}

interface ReviewPage {
  count: number;
  next: string | null;
  previous: string | null;
  results: Review[];
}

export default function CourseReviewDirectory({
  search = "",
}: {
  search?: string;
}) {
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState<ReviewPage | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();

    setData(null);
    setError(false);

    const params = new URLSearchParams({
      page: String(page),
      search: search.trim(),
    });

    request<ReviewPage>(
      `/api/v1/admin/learning/course-reviews/?${params}`,
      { signal: controller.signal }
    ).then(result => {
      if (controller.signal.aborted) return;

      if (
        !Array.isArray(result.results) ||
        !Number.isSafeInteger(result.count) ||
        result.count < 0
      ) {
        throw new Error("Invalid review directory");
      }

      setData(result);
    }).catch(() => {
      if (!controller.signal.aborted) setError(true);
    });

    return () => controller.abort();
  }, [page, search, revision]);

  if (error) return (
    <div role="alert" className="rounded-lg bg-amber-50 p-5">
      <p>Unable to load course reviews.</p>
      <button type="button"
        onClick={() => setRevision(v => v + 1)}
        className="mt-2 font-medium text-purple-700">
        Try again
      </button>
    </div>
  );

  if (!data) return (
    <div role="status"
      className="animate-pulse rounded-xl bg-gray-50 p-8">
      Loading course reviews...
    </div>
  );

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold">Student course reviews</h3>
        <span className="text-sm text-gray-500">
          {data.count} reviews
        </span>
      </div>

      {!data.results.length && (
        <div className="rounded-xl border border-dashed border-gray-200 p-10 text-center">
          <Star size={28} className="mx-auto text-gray-400" />
          <p className="mt-3 font-medium">No reviews found</p>
          <p className="mt-1 text-sm text-gray-500">
            Student feedback will appear here when available.
          </p>
        </div>
      )}

      {data.results.map(review => (
        <article key={review.id}
          className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-semibold">
                {review.course_title || "Course unavailable"}
              </h4>
              <p className="mt-1 text-xs text-gray-500">
                {new Date(review.created_at).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-amber-600">
              <Star size={17} fill="currentColor" />
              <span className="font-semibold">
                {review.rating}/5
              </span>
            </div>
          </div>

          <p className="mt-4 whitespace-pre-wrap break-words text-sm text-gray-700">
            {review.body || "No written feedback"}
          </p>

          {review.reply && (
            <div className="mt-4 rounded-lg bg-purple-50 p-4">
              <p className="text-xs font-semibold text-purple-700">
                Tutor response
              </p>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm">
                {review.reply}
              </p>
            </div>
          )}
        </article>
      ))}

      <div className="flex items-center justify-end gap-3">
        <button type="button"
          aria-label="Previous review page"
          disabled={!data.previous}
          onClick={() => setPage(v => Math.max(1, v - 1))}
          className="rounded-lg border p-2 disabled:opacity-30">
          <ChevronLeft size={16} />
        </button>
        <span className="text-sm text-gray-500">Page {page}</span>
        <button type="button"
          aria-label="Next review page"
          disabled={!data.next}
          onClick={() => setPage(v => v + 1)}
          className="rounded-lg border p-2 disabled:opacity-30">
          <ChevronRight size={16} />
        </button>
      </div>
    </section>
  );
}
