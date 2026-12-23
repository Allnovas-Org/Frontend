import { useAuthSession } from '../../../shared/hooks/useAuthSession';
import { useEffect, useState } from 'react';
import { NavLink, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowRight, Bookmark, CalendarDays, ChevronLeft, ChevronRight,
  CircleHelp, Compass, Flame, GraduationCap, Heart, ImagePlus,
  LayoutGrid, MessageCircle, MoreHorizontal, Plus, Search,
  Send, Share2, Sparkles, Users, Briefcase, X, RefreshCw,
} from 'lucide-react';

import {
  communityApi,
  type CommunityCategory,
  type CommunityPost,
  type CommunityComment,
  type Member,
  type PostInput,
} from '../../../shared/api/learningCommunity';

import './community-premium.css';

type Role = 'student' | 'tutor';

const categories: { value: CommunityCategory; label: string }[] = [
  { value: 'discussion', label: 'Discussion' },
  { value: 'question', label: 'Ask a question' },
  { value: 'showcase', label: 'Project showcase' },
  { value: 'insight', label: 'Share knowledge' },
  { value: 'opportunity', label: 'Opportunity' },
];

const navigation = [
  { path: 'feed', label: 'Community feed', icon: Compass },
  { path: 'trending', label: 'Trending', icon: Flame },
  { path: 'showcase', label: 'Showcase', icon: LayoutGrid },
  { path: 'opportunities', label: 'Opportunities', icon: Briefcase },
  { path: 'saved', label: 'Saved posts', icon: Bookmark },
  { path: 'events', label: 'Events', icon: CalendarDays },
  { path: 'mentorship', label: 'Mentorship', icon: GraduationCap },
];

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong. Please try again.';

function Avatar({ member }: { member: Member }) {
  const initials = member.name.trim().split(/\s+/)
    .slice(0, 2).map(name => name[0]?.toUpperCase()).join('');

  return <span className={`lc-avatar ${member.role}`}>
    {initials || 'A'}
  </span>;
}

function relativeTime(value: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(value)) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  return new Date(value).toLocaleDateString();
}

function PostImage({ post }: { post: CommunityPost }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [post.id, post.updated_at]);

  if (!post.has_image) return null;

  return failed
    ? <div className="lc-image-error">Image currently unavailable.</div>
    : <img
        className="lc-post-image"
        src={`https://backend.allnovas.com/api/v1/learning/community/posts/${post.id}/image/?v=${encodeURIComponent(post.updated_at)}`}
        alt={post.title || 'Community post image'}
        loading="lazy"
        onError={() => setFailed(true)}
      />;
}

function PostCard({
  post, onChange, onRemove, onEdit, onFollow, onNotice, base,
}: {
  post: CommunityPost;
  onChange: (post: CommunityPost) => void;
  onRemove: () => void;
  onEdit: () => void;
  onFollow: (member: string, active: boolean) => Promise<void>;
  onNotice: (message: string) => void;
  base: string;
}) {
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [commentCount, setCommentCount] = useState(0);
  const [commentPage, setCommentPage] = useState(1);
  const [draft, setDraft] = useState('');
  const [reply, setReply] = useState<CommunityComment | null>(null);
  const [commentLoading, setCommentLoading] = useState(false);

  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    try {
      await action();
    } catch (error) {
      onNotice(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function loadComments(page = 1) {
    setCommentLoading(true);
    try {
      const result = await communityApi.comments(post.id, page);
      setComments(result.results);
      setCommentCount(result.count);
      setCommentPage(page);
    } catch (error) {
      onNotice(errorMessage(error));
    } finally {
      setCommentLoading(false);
    }
  }

  return <article className="lc-card lc-post">
    <div className="lc-post-top">
      <Avatar member={post.author} />
      <div className="lc-author">
        <strong>{post.author.name}</strong>
        <span>{post.author.role === 'tutor' ? 'Tutor' : 'Student'} · {relativeTime(post.created_at)}</span>
      </div>
      {!post.is_owner && <button
        className="lc-follow"
        disabled={busy}
        onClick={() => run(() => onFollow(post.author.id, !post.following))}
      >{post.following ? 'Following' : '+ Follow'}</button>}
      <div className="lc-menu-wrap">
        <button className="lc-icon" aria-label="Post options" onClick={() => setMenu(!menu)}>
          <MoreHorizontal size={21} />
        </button>
        {menu && <div className="lc-menu">
          {post.is_owner ? <>
            <button onClick={() => { setMenu(false); onEdit(); }}>Edit post</button>
            <button disabled={busy} onClick={() => run(async () => {
              if (!window.confirm('Delete this post?')) return;
              await communityApi.remove(post.id);
              onRemove();
            })}>Delete post</button>
          </> : <button disabled={busy} onClick={() => run(async () => {
            const reason = window.prompt('Why are you reporting this post?');
            if (!reason?.trim()) return;
            await communityApi.report(post.id, reason.trim());
            setMenu(false);
            onNotice('Report submitted for review.');
          })}>Report post</button>}
        </div>}
      </div>
    </div>

    <span className={`lc-category ${post.category}`}>
      {categories.find(item => item.value === post.category)?.label || post.category}
    </span>

    {post.title && <h3>{post.title}</h3>}
    <p className="lc-post-body">{post.body}</p>
    <PostImage post={post} />

    <div className="lc-engagement">
      <button disabled={busy} className={post.liked ? 'active' : ''}
        onClick={() => run(async () => onChange(
          await communityApi.engage(post.id, 'like', !post.liked)
        ))}>
        <Heart size={19} fill={post.liked ? 'currentColor' : 'none'} />
        {post.like_count}
      </button>
      <button onClick={() => {
        setExpanded(!expanded);
        if (!expanded) void loadComments();
      }}>
        <MessageCircle size={19} /> {post.comment_count}
      </button>
      <button onClick={() => run(async () => {
        await navigator.clipboard.writeText(
          `${window.location.origin}${base}/feed?post=${post.id}`
        );
        onNotice('Post link copied.');
      })}><Share2 size={18} /> Share</button>
      <button disabled={busy} className={`lc-save ${post.saved ? 'active' : ''}`}
        aria-label={post.saved ? 'Remove bookmark' : 'Save post'}
        onClick={() => run(async () => onChange(
          await communityApi.engage(post.id, 'save', !post.saved)
        ))}>
        <Bookmark size={20} fill={post.saved ? 'currentColor' : 'none'} />
      </button>
    </div>

    {expanded && <div className="lc-comments">
      {commentLoading ? <p>Loading comments…</p> :
        comments.length === 0 ? <p>Start the conversation.</p> :
        comments.map(comment => <div
          key={comment.id}
          className={`lc-comment ${comment.parent ? 'reply' : ''}`}
        >
          <Avatar member={comment.author} />
          <div>
            <strong>{comment.author.name}</strong>
            <p>{comment.body}</p>
            <div className="lc-comment-actions">
              {!comment.parent && <button onClick={() => setReply(comment)}>Reply</button>}
              {comment.is_owner && <button disabled={busy} onClick={() => run(async () => {
                await communityApi.removeComment(post.id, comment.id);
                await loadComments();
                onChange(await communityApi.post(post.id));
              })}>Delete</button>}
            </div>
          </div>
        </div>)}

      {commentCount > 20 && <div className="lc-pagination">
        <button disabled={commentPage <= 1 || commentLoading}
          onClick={() => loadComments(commentPage - 1)}>Previous</button>
        <button disabled={commentPage * 20 >= commentCount || commentLoading}
          onClick={() => loadComments(commentPage + 1)}>Next</button>
      </div>}

      {reply && <div className="lc-reply-label">
        Replying to {reply.author.name}
        <button onClick={() => setReply(null)} aria-label="Cancel reply"><X size={15} /></button>
      </div>}

      <form className="lc-comment-form" onSubmit={event => {
        event.preventDefault();
        void run(async () => {
          if (!draft.trim()) return;
          await communityApi.comment(post.id, draft.trim(), reply?.id);
          setDraft('');
          setReply(null);
          await loadComments(Math.max(1, Math.ceil((commentCount + 1) / 20)));
          onChange(await communityApi.post(post.id));
        });
      }}>
        <input value={draft} maxLength={3000}
          onChange={event => setDraft(event.target.value)}
          placeholder="Write a thoughtful comment…" />
        <button className="lc-primary" disabled={busy || !draft.trim()} aria-label="Send comment">
          <Send size={17} />
        </button>
      </form>
    </div>}
  </article>;
}

export function PremiumCommunity({ role }: { role: Role }) {
  const { session } = useAuthSession();

  if (!session?.profile?.id) {
    return <div className="lc-card lc-empty">
      <p>Establishing your community session...</p>
    </div>;
  }

  return <PremiumCommunityContent
    key={`${role}-${session.profile.id}`}
    role={role}
  />;
}

function PremiumCommunityContent({ role }: { role: Role }) {
  const base = role === 'tutor' ? '/tutor/community' : '/dashboard/community';
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const section = location.pathname.split('/').filter(Boolean).pop() || 'feed';
  const sharedPost = params.get('post');

  const [me, setMe] = useState<Member | null>(null);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('');
  const [feed, setFeed] = useState(
    params.get('view') === 'mine' ? 'mine' :
      params.get('view') === 'following' ? 'following' : 'all'
  );
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [revision, setRevision] = useState(0);

  const [composer, setComposer] = useState(false);
  const [editing, setEditing] = useState<CommunityPost | null>(null);
  const [form, setForm] = useState<PostInput>({
    title: '', body: '', category: 'discussion',
  });
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [publishing, setPublishing] = useState(false);

  const futureSection = section === 'events' || section === 'mentorship';

  useEffect(() => {
    const controller = new AbortController();

    communityApi.me(controller.signal)
      .then(setMe)
      .catch(error => {
        if (!controller.signal.aborted) setNotice(errorMessage(error));
      });

    communityApi.members(controller.signal)
      .then(result => setMembers(result.results))
      .catch(() => {});

    return () => controller.abort();
  }, [role, revision]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
    setFilter('');
    setFeed(params.get('view') === 'mine' ? 'mine' :
      params.get('view') === 'following' ? 'following' : 'all');
  }, [section, params]);

  useEffect(() => {
    if (futureSection) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError('');

    const queryParams = new URLSearchParams({
      page: String(page),
      search: query,
      feed: section === 'saved' ? 'saved' :
        section === 'trending' ? 'trending' : feed,
    });

    const category = section === 'showcase' ? 'showcase' :
      section === 'opportunities' ? 'opportunity' : filter;

    if (category) queryParams.set('category', category);

    const request = sharedPost && section === 'feed'
      ? communityApi.post(sharedPost, controller.signal)
          .then(post => ({ results: [post], count: 1 }))
      : communityApi.posts(queryParams, controller.signal);

    request.then(result => {
      if (controller.signal.aborted) return;
      setPosts(result.results);
      setCount(result.count);
    }).catch(error => {
      if (!controller.signal.aborted) {
        setPosts([]);
        setError(errorMessage(error));
      }
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });

    return () => controller.abort();
  }, [section, query, filter, feed, page, revision, sharedPost, futureSection]);

  useEffect(() => {
    if (!image) {
      setPreview('');
      return;
    }

    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 7000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function openComposer(category: CommunityCategory = 'discussion', post?: CommunityPost) {
    setEditing(post || null);
    setForm(post
      ? { title: post.title, body: post.body, category: post.category }
      : { title: '', body: '', category });
    setImage(null);
    setComposer(true);
  }

  async function publish() {
    if (publishing || !form.body.trim()) return;

    setPublishing(true);
    try {
      const post = editing
        ? await communityApi.edit(editing.id, form)
        : await communityApi.create(form);

      if (image) {
        try {
          await communityApi.uploadImage(post.id, image);
        } catch (error) {
          setNotice(`Post saved, but image upload failed: ${errorMessage(error)}`);
          setEditing(post);
          setRevision(value => value + 1);
          return;
        }
      }

      setComposer(false);
      setEditing(null);
      setImage(null);
      setNotice('Your post has been published.');
      setPage(1);
      setRevision(value => value + 1);
    } catch (error) {
      setNotice(errorMessage(error));
    } finally {
      setPublishing(false);
    }
  }

  async function follow(id: string, active: boolean) {
    try {
      await communityApi.follow(id, active);
      setMembers(items => items.map(item => item.id === id
        ? { ...item, following: active } : item));
      setPosts(items => items.map(item => item.author.id === id
        ? { ...item, following: active } : item));
      if (feed === 'following') setRevision(value => value + 1);
    } catch (error) {
      setNotice(errorMessage(error));
    }
  }

  return <div className="lc-root">
    <section className="lc-hero">
      <div className="lc-hero-content">
        <span className="lc-eyebrow"><Sparkles size={15} /> ALLNOVA COMMUNITY</span>
        <h1>Learn together.<br />Grow together.</h1>
        <p>Connect with curious minds, share your expertise and turn knowledge into opportunity.</p>
        <button onClick={() => openComposer()} disabled={!me}>
          <Plus size={19} /> Start a conversation <ArrowRight size={17} />
        </button>
      </div>
      <div className="lc-hero-art" aria-hidden="true">
        <div className="lc-orbit orbit-one" />
        <div className="lc-orbit orbit-two" />
        <div className="lc-orbit orbit-three" />
        <div className="lc-art-center"><Users size={58} strokeWidth={1.5} /></div>
        <div className="lc-art-icon art-one"><MessageCircle /></div>
        <div className="lc-art-icon art-two"><GraduationCap /></div>
        <div className="lc-art-icon art-three"><Sparkles /></div>
      </div>
    </section>

    <nav className="lc-nav" aria-label="Community navigation">
      {navigation.map(item => <NavLink key={item.path} to={`${base}/${item.path}`}>
        <item.icon size={18} /> {item.label}
      </NavLink>)}
    </nav>

    <div className="lc-workspace">
      <main className="lc-main">
        <div className="lc-section-heading">
          <div>
            <span className="lc-overline">YOUR COMMUNITY</span>
            <h2>{navigation.find(item => item.path === section)?.label || 'Community feed'}</h2>
          </div>
          <button className="lc-icon lc-refresh" aria-label="Refresh community"
            onClick={() => setRevision(value => value + 1)}>
            <RefreshCw size={19} />
          </button>
        </div>

        {futureSection ? <div className="lc-card lc-empty">
          {section === 'events' ? <CalendarDays size={36} /> : <GraduationCap size={36} />}
          <h3>{section === 'events' ? 'Community events' : 'Mentorship network'}</h3>
          <p>This feature is being prepared. Explore the community feed to connect with other members in the meantime.</p>
          <NavLink className="lc-primary" to={`${base}/feed`}>Explore community</NavLink>
        </div> : <>
          {section === 'feed' && <div className="lc-card lc-composer-trigger">
            <div className="lc-composer-line">
              {me && <Avatar member={me} />}
              <button disabled={!me} onClick={() => openComposer()}>
                What would you like to share?
              </button>
            </div>
            <div className="lc-quick-actions">
              <button disabled={!me} onClick={() => openComposer('showcase')}><ImagePlus size={19} /> Showcase</button>
              <button disabled={!me} onClick={() => openComposer('question')}><CircleHelp size={19} /> Ask</button>
              <button disabled={!me} onClick={() => openComposer('insight')}><Sparkles size={19} /> Share insight</button>
            </div>
          </div>}

          <div className="lc-toolbar">
            <label className="lc-search">
              <Search size={19} />
              <input placeholder="Search community…" value={search}
                onChange={event => setSearch(event.target.value)} />
            </label>
            {section !== 'saved' && <button className="lc-primary" disabled={!me}
              onClick={() => openComposer(section === 'showcase' ? 'showcase' :
                section === 'opportunities' ? 'opportunity' : 'discussion')}>
              <Plus size={18} /> Create
            </button>}
          </div>

          {sharedPost && <button className="lc-follow" onClick={() => setParams({})}>
            <ChevronLeft size={17} /> Back to all posts
          </button>}

          {section === 'feed' && !sharedPost && <>
            <div className="lc-feed-tabs">
              {[['all', 'For you'], ['following', 'Following'], ['mine', 'My posts']].map(([value, label]) =>
                <button key={value} className={feed === value ? 'active' : ''}
                  onClick={() => {
                    setParams(value === 'all' ? {} : { view: value });
                    setFeed(value);
                    setPage(1);
                  }}>{label}</button>)}
            </div>
            <div className="lc-filters">
              <button className={!filter ? 'active' : ''} onClick={() => { setFilter(''); setPage(1); }}>All topics</button>
              {categories.map(item => <button key={item.value}
                className={filter === item.value ? 'active' : ''}
                onClick={() => { setFilter(item.value); setPage(1); }}>
                {item.label}
              </button>)}
            </div>
          </>}

          {loading ? <div className="lc-loading" aria-label="Loading community">
            {[1, 2, 3].map(item => <div className="lc-skeleton" key={item} />)}
          </div> : error ? <div className="lc-card lc-empty">
            <CircleHelp size={32} /><h3>Unable to load community</h3>
            <p>{error}</p>
            <button className="lc-primary" onClick={() => setRevision(value => value + 1)}>Try again</button>
          </div> : posts.length === 0 ? <div className="lc-card lc-empty">
            <MessageCircle size={36} />
            <h3>{section === 'saved' ? 'Your reading list starts here' : 'Be part of the conversation'}</h3>
            <p>{section === 'saved' ? 'Save interesting posts to find them again later.' :
              'No posts match this view yet. Share something valuable with the community.'}</p>
            {section !== 'saved' && <button className="lc-primary" disabled={!me}
              onClick={() => openComposer(section === 'showcase' ? 'showcase' :
                section === 'opportunities' ? 'opportunity' : 'discussion')}>Create a post</button>}
          </div> : posts.map(post => <PostCard
            key={post.id}
            post={post}
            base={base}
            onNotice={setNotice}
            onFollow={follow}
            onEdit={() => openComposer(post.category, post)}
            onRemove={() => {
              setPosts(items => items.filter(item => item.id !== post.id));
              setRevision(value => value + 1);
            }}
            onChange={updated => setPosts(items => items
              .map(item => item.id === updated.id ? updated : item)
              .filter(item => section !== 'saved' || item.saved))}
          />)}

          {!loading && !error && count > 20 && <div className="lc-pagination">
            <button disabled={page === 1} onClick={() => setPage(value => value - 1)}><ChevronLeft size={18} /> Previous</button>
            <span>Page {page} of {Math.ceil(count / 20)}</span>
            <button disabled={page * 20 >= count} onClick={() => setPage(value => value + 1)}>Next <ChevronRight size={18} /></button>
          </div>}
        </>}
      </main>

      <aside className="lc-rail">
        <div className="lc-card lc-profile">
          {me && <>
            <Avatar member={me} />
            <h3>{me.name}</h3>
            <span className="lc-role-label">{me.role === 'tutor' ? 'Tutor community' : 'Student community'}</span>
          </>}
          <p>Your next breakthrough could begin with a conversation.</p>
          <NavLink to={`${base}/feed?view=mine`}>View my contributions <ArrowRight size={15} /></NavLink>
        </div>

        <div className="lc-card lc-network">
          <div className="lc-rail-heading"><Users size={20} /><h3>Grow your network</h3></div>
          <p>Discover students and tutors to learn with.</p>
          {members.length === 0 ? <p>No suggestions available yet.</p> :
            members.slice(0, 5).map(member => <div className="lc-member" key={member.id}>
              <Avatar member={member} />
              <div><strong>{member.name}</strong><span>{member.role}</span></div>
              <button className="lc-follow" onClick={() => follow(member.id, !member.following)}>
                {member.following ? 'Following' : 'Follow'}
              </button>
            </div>)}
        </div>

        <div className="lc-card lc-discover">
          <div className="lc-rail-heading"><Flame size={20} /><h3>Explore community</h3></div>
          {[
            ['trending', 'Trending conversations', 'See what members are discussing'],
            ['showcase', 'Project showcase', 'Discover work from the community'],
            ['opportunities', 'New opportunities', 'Find community-shared openings'],
          ].map(([path, label, description]) => <NavLink key={path} to={`${base}/${path}`}>
            <div><strong>{label}</strong><span>{description}</span></div>
            <ChevronRight size={18} />
          </NavLink>)}
        </div>

        <div className="lc-guidelines">
          <Sparkles size={20} />
          <strong>Build a better community.</strong>
          <p>Be respectful, share useful knowledge and report harmful or misleading content.</p>
        </div>
      </aside>
    </div>

    {notice && <div className="lc-notice" role="status">
      <span>{notice}</span>
      <button aria-label="Dismiss notification" onClick={() => setNotice('')}><X size={18} /></button>
    </div>}

    {composer && <div className="lc-overlay" onClick={() => !publishing && setComposer(false)}>
      <section className="lc-modal" role="dialog" aria-modal="true" aria-label="Create community post"
        onClick={event => event.stopPropagation()}>
        <div className="lc-modal-heading">
          <div><span className="lc-overline">SHARE SOMETHING VALUABLE</span>
            <h2>{editing ? 'Edit your post' : 'Create a post'}</h2></div>
          <button className="lc-icon" disabled={publishing} aria-label="Close composer" onClick={() => setComposer(false)}><X /></button>
        </div>

        {me && <div className="lc-post-top">
          <Avatar member={me} /><div className="lc-author"><strong>{me.name}</strong><span>Learning community</span></div>
        </div>}

        <form onSubmit={event => { event.preventDefault(); void publish(); }}>
          <label>Post type</label>
          <select value={form.category} onChange={event => setForm({
            ...form, category: event.target.value as CommunityCategory,
          })}>
            {categories.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          <label>Title (optional)</label>
          <input value={form.title} maxLength={150}
            placeholder="Give your post a title"
            onChange={event => setForm({ ...form, title: event.target.value })} />
          <label>Your post</label>
          <textarea autoFocus rows={6} maxLength={10000} required
            value={form.body} placeholder="Share an idea, question or something you've learned…"
            onChange={event => setForm({ ...form, body: event.target.value })} />

          <div className="lc-character-count">{form.body.length}/10,000</div>

          {preview && <div className="lc-preview">
            <img src={preview} alt="Image preview" />
            <button type="button" onClick={() => setImage(null)} aria-label="Remove selected image"><X size={18} /></button>
          </div>}

          {editing?.has_image && !preview && <button type="button" className="lc-follow"
            disabled={publishing} onClick={async () => {
              try {
                await communityApi.removeImage(editing.id);
                setEditing({ ...editing, has_image: false });
                setRevision(value => value + 1);
              } catch (error) { setNotice(errorMessage(error)); }
            }}>Remove existing image</button>}

          <div className="lc-modal-footer">
            <label className="lc-upload">
              <ImagePlus size={20} /> Add image
              <input type="file" accept="image/jpeg,image/png,image/webp"
                onChange={event => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  if (file.size > 5 * 1024 * 1024) {
                    setNotice('Choose an image smaller than 5 MB.');
                    return;
                  }
                  setImage(file);
                }} />
            </label>
            <button className="lc-primary" disabled={publishing || !form.body.trim()}>
              {publishing ? 'Publishing…' : editing ? 'Save changes' : 'Publish post'}
              <ArrowRight size={17} />
            </button>
          </div>
        </form>
      </section>
    </div>}
  </div>;
}
