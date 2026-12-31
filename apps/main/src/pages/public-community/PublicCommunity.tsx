import { CommunityEventCard } from "../../../../../shared/ui/CommunityEvent";
import type { EventDetails } from "../../../../../shared/ui/CommunityEvent";
import { PollCard, type PollData } from "../../../../../shared/ui/CommunityPoll";
import { AllnovaSignatureArrow as ArrowRight } from "../../../../../shared/ui/AllnovaArrows";
import { ContentSkeleton } from "../../components/loading/Loading";
import officialLogo from "../../assets/allnova-logo-black.png";
import SignInModal from "../auth/SignInFlow/SignInModal";
import SignupModal from "../auth/SignupFlow/SignupModal";
import * as React from "react";
import { useEffect, useState } from "react";
import { Link, useParams, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Globe, Heart, MessageCircle, Share2, Search, Users, Bookmark, AlertCircle } from "lucide-react";
import "./public-community.css";

type PublicPost = {
  poll?: PollData | null;
  event_details?: EventDetails | null;
  images?: { id: string }[];
  id: string;
  author_name: string;
  title: string;
  body: string;
  category: string;
  created_at: string;
  visibility: "public";
  locked: boolean;
};

type PublicFeed = {
  results: PublicPost[];
  has_next: boolean;
};

const API = "https://backend.allnovas.com/api/v1/community/public/posts/";
const PLATFORM = "Freelance";
const SIGN_IN = "?auth=signin";
const SIGN_UP = "?auth=signup";

const postPath = (id: string) =>
  `/community/posts/${encodeURIComponent(id)}`;

export default function PublicCommunity() {
  const { postId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const authMode = new URLSearchParams(location.search).get("auth");

  function closeAuth() {
    navigate(location.pathname, {
      replace: true,
      state: location.state,
    });
  }

  const [posts, setPosts] = useState<PublicPost[]>([]);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [join, setJoin] = useState(false);
  const [selectedPost, setSelectedPost] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    setPosts([]);

    const params = new URLSearchParams({
      page: String(page),
      search: query,
    });

    const url = postId
      ? `${API}${encodeURIComponent(postId)}/`
      : `${API}?${params}`;

    async function load() {
      try {
        const response = await fetch(url, {
          credentials: "omit",
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error(
              "This post is unavailable or visible only to Allnova members."
            );
          }

          if (response.status === 429) {
            throw new Error(
              "Too many requests. Please try again shortly."
            );
          }

          throw new Error(
            "We could not load the community. Please try again."
          );
        }

        const data = await response.json();

        if (controller.signal.aborted) return;

        if (postId) {
          setPosts([data as PublicPost]);
          setHasNext(false);
        } else {
          const feed = data as PublicFeed;
          setPosts(feed.results);
          setHasNext(Boolean(feed.has_next));
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to connect to the community."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => controller.abort();
  }, [postId, page, query, retry]);

  useEffect(() => {
    const previous = document.title;

    document.title = postId && posts[0]?.title
      ? `${posts[0].title} | Allnova`
      : `Community | Allnova ${PLATFORM}`;

    return () => {
      document.title = previous;
    };
  }, [postId, posts]);

  useEffect(() => {
    if (!join) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;

    document.body.style.overflow = "hidden";

    const dialog = document.querySelector<HTMLElement>(
      ".apc-dialog"
    );

    const focusable = () => Array.from(
      dialog?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])'
      ) ?? []
    );

    focusable()[0]?.focus();

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setJoin(false);
      }

      if (event.key === "Tab") {
        const items = focusable();
        const first = items[0];
        const last = items[items.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (
          !event.shiftKey && document.activeElement === last
        ) {
          event.preventDefault();
          first?.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKey);

      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus();
      }
    };
  }, [join]);

  useEffect(() => {
    if (authMode === "signin" || authMode === "signup") {
      setJoin(false);
    }
  }, [authMode]);

  const authState = {
    from: {
      pathname: selectedPost
        ? postPath(selectedPost)
        : postId ? postPath(postId) : "/community",
    },
  };

  async function share(post: PublicPost) {
    const url = new URL(
      postPath(post.id),
      window.location.origin
    ).href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: post.title || "Allnova community post",
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setNotice("Post link copied.");
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }

      setNotice("Unable to share. Open the post and copy its URL.");
    }
  }

  return (
    <div className="apc-page">
      <header className="apc-header">
        <div className="apc-header-inner">
          <Link to="/" className="apc-brand">
            <img src={officialLogo} alt="Allnova" className="apc-official-logo" />
            <small>{PLATFORM}</small>
          </Link>

          <nav aria-label="Public navigation">
            <Link className="apc-nav-community" to="/community">
              Community
            </Link>
            <Link to={SIGN_IN} state={authState}>
              Sign in
            </Link>
            <Link className="apc-primary" to={SIGN_UP}
              state={authState}>
              Join Allnova
            </Link>
          </nav>
        </div>
      </header>

      <main className="apc-container">
        {postId ? (
          <Link className="apc-back" to="/community">
            <ArrowLeft size={17} /> Explore community
          </Link>
        ) : (
          <section className="apc-hero">
            <div className="apc-eyebrow">
              <Globe size={15} /> THE ALLNOVA COMMUNITY
            </div>

            <h1>Great ideas grow together.</h1>

            <p>
              Discover new perspectives, exchange knowledge
              and connect with ambitious people.
            </p>

            <form className="apc-search" onSubmit={(event) => {
              event.preventDefault();
              setPage(1);
              setQuery(search.trim());
            }}>
              <Search size={20} />
              <input
                aria-label="Search public discussions"
                placeholder="Search public discussions"
                value={search}
                maxLength={200}
                onChange={(event) => setSearch(event.target.value)}
              />
              <button type="submit">Search</button>
            </form>
          </section>
        )}

        <div className="apc-layout">
          <section className="apc-feed" aria-label="Public posts">
            <div className="apc-feed-heading">
              <h2>{postId ? "Community discussion" : "Public discussions"}</h2>
              {!postId && <span>Latest posts</span>}
            </div>

            {notice && (
              <div className="apc-notice" role="status">{notice}</div>
            )}

            {loading && (
              <ContentSkeleton variant="list" label="Loading community…"/>
            )}

            {!loading && error && (
              <div className="apc-state" role="alert">
                <AlertCircle size={30} />
                <h3>{error}</h3>
                <button className="apc-secondary"
                  onClick={() => setRetry(value => value + 1)}>
                  Try again
                </button>
                <Link to={SIGN_IN} state={authState}>
                  Sign in to Allnova
                </Link>
              </div>
            )}

            {!loading && !error && posts.length === 0 && (
              <div className="apc-state">
                <Users size={34} />
                <h3>No public discussions found</h3>
                <p>
                  {query
                    ? "Try searching for a different topic."
                    : "Public discussions will appear here when members share them."}
                </p>
              </div>
            )}

            {!loading && !error && posts.map(post => (
              <article key={post.id} className="apc-post">
                <div className="apc-author">
                  <div className="apc-avatar">
                    {post.author_name.slice(0, 1).toUpperCase() || "A"}
                  </div>
                  <div>
                    <strong>{post.author_name}</strong>
                    <small>
                      {new Date(post.created_at).toLocaleDateString()}
                      {" · Public post"}
                    </small>
                  </div>
                  <Globe className="apc-globe" size={18} />
                </div>

                <span className="apc-category">{post.category}</span>

                {post.title && (
                  <h3>
                    <Link to={postPath(post.id)}>{post.title}</Link>
                  </h3>
                )}

                <p className="apc-body">{post.body.split(/(\*\*[^*]+\*\*)/g).map(
                  (part, index) =>
                    part.startsWith("**") && part.endsWith("**")
                      ? <strong key={index}>{part.slice(2, -2)}</strong>
                      : part
                )}</p>
                <CommunityEventCard event={post.event_details}/>
{post.poll && <PollCard key={post.id} poll={post.poll}/>}

<PublicPostGallery key={post.id} post={post} />

                {!postId && (
                  <Link className="apc-read-post" to={postPath(post.id)}>
                    Open discussion <ArrowRight size={16} />
                  </Link>
                )}

                {postId && (
                  <p className="apc-muted">
                    Sign in to view member discussions and attachments.
                  </p>
                )}


                {post.locked && (
                  <p className="apc-muted">Replies are closed.</p>
                )}

                <div className="apc-actions">
                  <button onClick={() => {
                    setSelectedPost(post.id);
                    setJoin(true);
                  }}>
                    <Heart size={19} /> Like
                  </button>
                  <button disabled={post.locked}
                    onClick={() => {
                    setSelectedPost(post.id);
                    setJoin(true);
                  }}>
                    <MessageCircle size={19} /> Comment
                  </button>
                  <button onClick={() => void share(post)}>
                    <Share2 size={19} /> Share
                  </button>
                  <button aria-label="Save post"
                    onClick={() => {
                    setSelectedPost(post.id);
                    setJoin(true);
                  }}>
                    <Bookmark size={19} />
                  </button>
                </div>
              </article>
            ))}

            {!postId && !loading && !error && (
              <div className="apc-pagination">
                <button disabled={page === 1}
                  onClick={() => setPage(value => value - 1)}>
                  <ArrowLeft size={16} /> Previous
                </button>
                <span>Page {page}</span>
                <button disabled={!hasNext}
                  onClick={() => setPage(value => value + 1)}>
                  Next <ArrowRight size={16} />
                </button>
              </div>
            )}
          </section>

          <aside className="apc-sidebar">
            <div className="apc-join-card">
              <div className="apc-join-icon"><Users size={25} /></div>
              <h2>Find your people.</h2>
              <p>
                Join Allnova to share ideas, participate in
                discussions and build meaningful connections.
              </p>
              <Link className="apc-primary" to={SIGN_UP}
                state={authState}>
                Create an account <ArrowRight size={17} />
              </Link>
              <Link to={SIGN_IN} state={authState}>
                Already a member? Sign in
              </Link>
            </div>

            <div className="apc-info">
              <Globe size={19} />
              <div>
                <strong>Open to everyone</strong>
                <p>
                  Only posts explicitly made public by their
                  authors appear in this community.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer className="apc-footer">
        Allnova {PLATFORM} · Learn. Connect. Grow.
      </footer>


      <SignInModal
        isOpen={authMode === "signin"}
        onClose={closeAuth}
        onSwitchToSignUp={() => navigate("?auth=signup", {
          replace: true,
          state: location.state,
        })}
      />
      <SignupModal
        isOpen={authMode === "signup"}
        onClose={closeAuth}
      />

      {join && (
        <div className="apc-overlay"
          onClick={() => setJoin(false)}>
          <section className="apc-dialog" role="dialog"
            aria-modal="true" aria-label="Join the conversation"
            onClick={event => event.stopPropagation()}>
            <div className="apc-join-icon"><Users size={26} /></div>
            <h2>Join the conversation.</h2>
            <p>
              Create an account or sign in to react, comment
              and save community posts.
            </p>
            <Link className="apc-primary" to={SIGN_UP}
              state={authState}>Create an account</Link>
            <Link className="apc-secondary" to={SIGN_IN}
              state={authState}>Sign in</Link>
            <button className="apc-dismiss"
              onClick={() => setJoin(false)}>
              Continue browsing
            </button>
          </section>
        </div>
      )}
    </div>
  );
}


function PublicPostGallery({ post }: { post: PublicPost }) {
  const [active, setActive] = useState<string | null>(null);

  const images = post.images ?? [];

  const url = (id: string) =>
    "https://backend.allnovas.com/api/v1/community/public/posts/" +
    encodeURIComponent(post.id) +
    "/images/" + encodeURIComponent(id) + "/";

  if (!images.length) return null;

  return (
    <div className="apc-gallery">
      <div className={
        images.length === 1
          ? "apc-gallery-grid single"
          : "apc-gallery-grid"
      }>
        {images.map((image, index) => (
          <button
            key={image.id}
            type="button"
            className="apc-picture"
            onClick={() => setActive(image.id)}
            aria-label={`Open picture ${index + 1}`}
          >
            <img
              src={url(image.id)}
              loading="lazy"
              decoding="async"
              alt={`Post attachment ${index + 1}`}
            />
          </button>
        ))}
      </div>

      {active && (
        <div
          className="apc-photo-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Post picture"
          onClick={() => setActive(null)}
          onKeyDown={event => {
            if (event.key === "Escape") setActive(null);
          }}
        >
          <button
            type="button"
            autoFocus
            className="apc-photo-close"
            onClick={() => setActive(null)}
            aria-label="Close picture"
          >×</button>

          <img
            src={url(active)}
            alt="Enlarged post attachment"
            onClick={event => event.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
