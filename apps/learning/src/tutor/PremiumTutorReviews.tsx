import { useEffect, useState } from "react";
import {
  Star, MessageCircle, TrendingUp, Reply,
  RefreshCw, LoaderCircle, ChevronLeft,
  ChevronRight, CheckCircle2,
} from "lucide-react";

import {
  learningReviewsApi,
  type ReviewPage,
} from "../shared/api/learningReviews";

import "./premium-reviews.css";

const filters = [
  ["all", "All reviews"],
  ["unreplied", "Unreplied"],
  ["replied", "Replied"],
  ["five", "5 stars"],
  ["low", "Low ratings"],
];

export function PremiumTutorReviews() {
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState<ReviewPage>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [replying, setReplying] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    setData(undefined);

    learningReviewsApi.tutorReviews(
      filter, page, controller.signal,
    ).then(result => {
      if (!controller.signal.aborted) setData(result);
    }).catch(cause => {
      if (!controller.signal.aborted) {
        setError(cause instanceof Error
          ? cause.message : "Unable to load reviews.");
      }
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });

    return () => controller.abort();
  }, [filter, page, revision]);

  async function postReply(id: string) {
    if (!draft.trim() || saving) return;

    setSaving(true);
    setError("");
    setNotice("");

    try {
      await learningReviewsApi.reply(id, draft.trim());
      setReplying(null);
      setDraft("");
      setNotice("Your response has been published.");
      setPage(1);
      setRevision(value => value + 1);
    } catch (cause) {
      setError(cause instanceof Error
        ? cause.message : "Unable to publish your response.");
    } finally {
      setSaving(false);
    }
  }

  const stats = data?.statistics;

  const metrics = [
    {
      label: "Overall rating",
      value: stats?.average?.toFixed(1) ?? "—",
      note: "Average student rating",
      icon: Star,
    },
    {
      label: "Total reviews",
      value: stats?.total ?? "—",
      note: "Across your courses",
      icon: MessageCircle,
    },
    {
      label: "Positive feedback",
      value: stats?.positive_percentage == null
        ? "—" : `${stats.positive_percentage}%`,
      note: "4 and 5 star reviews",
      icon: TrendingUp,
    },
    {
      label: "Awaiting response",
      value: stats?.unreplied ?? "—",
      note: "Unreplied reviews",
      icon: Reply,
    },
  ];

  return (
    <div className="prv">
      <header className="prv-header">
        <div>
          <span className="prv-eyebrow">TEACHING PERFORMANCE</span>
          <h1>Reviews &amp; feedback</h1>
          <p>Understand your learners. Improve your impact.</p>
        </div>

        <button
          className="prv-button"
          disabled={loading || saving}
          onClick={() => setRevision(value => value + 1)}
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </header>

      <div className="prv-metrics">
        {metrics.map(metric => (
          <section className="prv-card prv-metric" key={metric.label}>
            <div className="prv-metric-top">
              <span>{metric.label}</span>
              <div className="prv-icon">
                <metric.icon size={19} />
              </div>
            </div>
            <strong>{metric.value}</strong>
            <small>{metric.note}</small>
          </section>
        ))}
      </div>

      {notice && (
        <div className="prv-success" role="status">
          <CheckCircle2 size={18} /> {notice}
        </div>
      )}

      {error && (
        <div className="prv-error" role="alert">
          {error}
        </div>
      )}

      <div className="prv-grid">
        <main className="prv-feed">
          <div className="prv-filters">
            {filters.map(([value, label]) => (
              <button
                key={value}
                className={filter === value ? "active" : ""}
                aria-pressed={filter === value}
                disabled={saving}
                onClick={() => {
                  setFilter(value);
                  setPage(1);
                  setReplying(null);
                  setDraft("");
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="prv-card prv-empty">
              <LoaderCircle className="animate-spin" size={26} />
              <p>Loading student feedback...</p>
            </div>
          ) : !data ? (
            <div className="prv-card prv-empty">
              <p>Reviews could not be loaded.</p>
              <button className="prv-button"
                onClick={() => setRevision(value => value + 1)}>
                Try again
              </button>
            </div>
          ) : data.results.length === 0 ? (
            <div className="prv-card prv-empty">
              <div className="prv-empty-icon">
                <MessageCircle size={32} />
              </div>
              <h3>{stats?.total
                ? "No matching reviews"
                : "Your teaching journey starts here"}</h3>
              <p>{stats?.total
                ? "Try selecting another review filter."
                : "Genuine student feedback will appear here once learners review your courses."}</p>
            </div>
          ) : data.results.map(review => (
            <article className="prv-card prv-review" key={review.id}>
              <div className="prv-review-header">
                <div className="prv-avatar">
                  {review.student_name.split(/\s+/)
                    .slice(0, 2).map(name => name[0]).join("").toUpperCase()}
                </div>
                <div className="prv-review-name">
                  <strong>{review.student_name}</strong>
                  <small>{review.course}</small>
                  <span className="prv-stars"
                    aria-label={`${review.rating} out of 5 stars`}>
                    {"★".repeat(review.rating)}
                    <span className="prv-unfilled">
                      {"★".repeat(5 - review.rating)}
                    </span>
                    <small>{review.rating}.0</small>
                  </span>
                </div>
                <time>{new Date(review.created_at)
                  .toLocaleDateString(undefined, {
                    day: "numeric", month: "short", year: "numeric",
                  })}</time>
              </div>

              <p className="prv-review-body">{review.body}</p>

              {review.reply ? (
                <div className="prv-response">
                  <strong><Reply size={15} /> Your response</strong>
                  <p>{review.reply}</p>
                </div>
              ) : replying === review.id ? (
                <div className="prv-editor">
                  <textarea
                    rows={4}
                    maxLength={2000}
                    aria-label="Your response"
                    placeholder="Write a thoughtful response..."
                    value={draft}
                    disabled={saving}
                    onChange={event => setDraft(event.target.value)}
                  />
                  <small>{draft.length}/2000</small>
                  <div className="prv-actions">
                    <button className="prv-button"
                      disabled={saving}
                      onClick={() => setReplying(null)}>
                      Cancel
                    </button>
                    <button className="prv-primary"
                      disabled={saving || !draft.trim()}
                      onClick={() => void postReply(review.id)}>
                      {saving ? "Publishing..." : "Post response"}
                    </button>
                  </div>
                </div>
              ) : (
                <button className="prv-reply"
                  disabled={saving}
                  onClick={() => {
                    setReplying(review.id);
                    setDraft("");
                  }}>
                  <Reply size={16} /> Respond to review
                </button>
              )}
            </article>
          ))}

          {data && (data.previous || data.next) && (
            <div className="prv-pagination">
              <button className="prv-button"
                disabled={!data.previous || saving}
                onClick={() => setPage(value => value - 1)}>
                <ChevronLeft size={16} /> Previous
              </button>
              <small>Page {page}</small>
              <button className="prv-button"
                disabled={!data.next || saving}
                onClick={() => setPage(value => value + 1)}>
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}
        </main>

        <aside className="prv-card prv-breakdown">
          <h3>Rating breakdown</h3>
          <div className="prv-score">
            <strong>{stats?.average?.toFixed(1) ?? "—"}</strong>
            <div>
              <span className="prv-stars"
                aria-label={stats?.average == null
                  ? "Not rated yet"
                  : `${stats.average} out of 5 stars`}>
                {"★".repeat(Math.round(stats?.average ?? 0))}
                <span className="prv-unfilled">
                  {"★".repeat(5 - Math.round(stats?.average ?? 0))}
                </span>
              </span>
              <small>{stats
                ? `${stats.total} total reviews`
                : "Loading ratings"}</small>
            </div>
          </div>

          {[5, 4, 3, 2, 1].map(rating => {
            const count = stats?.breakdown[String(rating)] ?? 0;
            const percentage = stats?.total
              ? count * 100 / stats.total : 0;

            return (
              <div className="prv-rating-row" key={rating}>
                <span>{rating} ★</span>
                <div className="prv-track">
                  <div style={{ width: `${percentage}%` }} />
                </div>
                <small>{stats ? count : "—"}</small>
              </div>
            );
          })}

          <div className="prv-tip">
            <MessageCircle size={20} />
            <div>
              <strong>Make feedback count</strong>
              <p>Thoughtful responses help build trust with your learners.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
