import { useEffect, useState } from "react";
import {
  Star, MessageSquare, CheckCircle2,
  LoaderCircle, Reply,
} from "lucide-react";

import {
  learningReviewsApi,
  type StudentReviewState,
} from "../../../shared/api/learningReviews";

import "./student-course-review.css";

export default function StudentCourseReview({
  courseId,
}: {
  courseId: string;
}) {
  return <ReviewEditor key={courseId} courseId={courseId} />;
}

function ReviewEditor({ courseId }: { courseId: string }) {
  const [data, setData] = useState<StudentReviewState>();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    learningReviewsApi.studentReview(
      courseId, controller.signal,
    ).then(result => {
      if (!controller.signal.aborted) setData(result);
    }).catch(cause => {
      if (!controller.signal.aborted) {
        setError(cause instanceof Error
          ? cause.message : "Unable to load your review.");
      }
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });

    return () => controller.abort();
  }, [courseId, revision]);

  async function submit() {
    if (!rating || body.trim().length < 10 || saving) return;

    setSaving(true);
    setError("");

    try {
      const review = await learningReviewsApi.submit(
        courseId, rating, body.trim(),
      );

      setData({ eligible: true, review });
      setBody("");
    } catch (cause) {
      setError(cause instanceof Error
        ? cause.message : "Unable to submit your review.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return (
    <section className="scr">
      <LoaderCircle className="animate-spin" size={20} />
      <p>Loading course feedback...</p>
    </section>
  );

  if (!data) return (
    <section className="scr">
      <p role="alert">{error || "Review unavailable."}</p>
      <button type="button" className="scr-secondary"
        onClick={() => setRevision(value => value + 1)}>
        Try again
      </button>
    </section>
  );

  if (!data.eligible && !data.review) return (
    <section className="scr">
      <h3>Course feedback</h3>
      <p>
        Your current course access is not eligible for review submission.
      </p>
    </section>
  );

  const labels = [
    "Poor", "Fair", "Good", "Very good", "Excellent",
  ];

  return (
    <section className="scr">
      <div className="scr-heading">
        <div className="scr-icon">
          <MessageSquare size={22} />
        </div>
        <div>
          <h3>{data.review
            ? "Your course review"
            : "Share your learning experience"}</h3>
          <p>Help tutors improve and other learners make informed choices.</p>
        </div>
      </div>

      {data.review ? (
        <>
          <div className="scr-confirmed">
            <CheckCircle2 size={17} />
            Review submitted
          </div>

          <div className="scr-stars"
            aria-label={`${data.review.rating} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map(value => (
              <Star key={value} size={25}
                fill={value <= data.review!.rating
                  ? "currentColor" : "none"}
                className={value <= data.review!.rating
                  ? "selected" : ""} />
            ))}
          </div>

          <p className="scr-body">{data.review.body}</p>

          {data.review.reply ? (
            <div className="scr-response">
              <strong><Reply size={16} /> Tutor response</strong>
              <p>{data.review.reply}</p>
            </div>
          ) : (
            <p>Your tutor has not responded yet.</p>
          )}

          <button type="button" className="scr-secondary"
            onClick={() => setRevision(value => value + 1)}>
            Refresh feedback
          </button>
        </>
      ) : (
        <>
          <strong>How would you rate this course?</strong>

          <div className="scr-stars"
            role="group" aria-label="Course rating"
            onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map(value => (
              <button key={value} type="button"
                aria-label={`${value} stars`}
                aria-pressed={rating === value}
                disabled={saving}
                className={value <= (hover || rating)
                  ? "selected" : ""}
                onMouseEnter={() => setHover(value)}
                onClick={() => setRating(value)}>
                <Star size={32}
                  fill={value <= (hover || rating)
                    ? "currentColor" : "none"} />
              </button>
            ))}
            <span>{labels[(hover || rating) - 1]
              || "Select a rating"}</span>
          </div>

          <label htmlFor="course-review-body">
            Tell us about your experience
          </label>

          <textarea
            id="course-review-body"
            rows={5}
            maxLength={2000}
            disabled={saving}
            value={body}
            placeholder="What did you learn? What worked well? What could be improved?"
            onChange={event => setBody(event.target.value)}
          />

          <div className="scr-footer">
            <small>{body.length}/2000 characters · Minimum 10</small>

            <button type="button"
              className="scr-primary"
              disabled={saving || !rating || body.trim().length < 10}
              onClick={() => void submit()}>
              {saving ? "Submitting..." : "Submit review"}
            </button>
          </div>

          <small>One review per course. Your tutor can see your name and feedback.</small>
        </>
      )}

      {error && <p className="scr-error" role="alert">{error}</p>}
    </section>
  );
}
