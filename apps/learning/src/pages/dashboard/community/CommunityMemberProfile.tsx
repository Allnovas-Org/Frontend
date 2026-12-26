import { CommunityConnections } from './CommunityConnections';
import { CommunityCover } from './CommunityCover';
import { LoadingSkeleton } from '../../../shared/components/LoadingSkeleton'
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, BadgeCheck, Briefcase, GraduationCap,
  LayoutGrid, MessageSquare, UserPlus,
} from 'lucide-react';

import {
  communityApi,
  communityProfileApi,
  type CommunityMemberProfile as Profile,
  type CommunityPost,
} from '../../../shared/api/learningCommunity';

import { useAuthSession } from '../../../shared/hooks/useAuthSession';
import { MemberAvatar, useCommunityBase } from './CommunityMember';

import './community-premium.css';
import './community-member.css';

export function CommunityMemberProfile() {
  const { session } = useAuthSession();
  const { memberId } = useParams();

  return <ProfileContent
    key={`${session?.profile.id}:${memberId}`}
    id={memberId || ''}
  />;
}

function ProfileContent({ id }: { id: string }) {
  const base = useCommunityBase();

  const [profile, setProfile] = useState<Profile>();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [tab, setTab] = useState('overview');
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [error, setError] = useState('');
  const [postError, setPostError] = useState('');
  const [loading, setLoading] = useState(true);
  const [postLoading, setPostLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [connections, setConnections] =
    useState<'followers' | 'following'>();


  useEffect(() => {
    const controller = new AbortController();

    communityProfileApi.profile(id, controller.signal)
      .then(value => {
        if (!controller.signal.aborted) setProfile(value);
      })
      .catch(error => {
        if (!controller.signal.aborted) setError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id]);

  useEffect(() => {
    if (tab === 'overview') return;

    const controller = new AbortController();
    setPostLoading(true);
    setPostError('');
    setPosts([]);

    communityProfileApi.posts(
      id, tab === 'showcase', page, controller.signal
    ).then(result => {
      if (!controller.signal.aborted) {
        setPosts(result.results);
        setCount(result.count);
      }
    }).catch(error => {
      if (!controller.signal.aborted) setPostError(error.message);
    }).finally(() => {
      if (!controller.signal.aborted) setPostLoading(false);
    });

    return () => controller.abort();
  }, [id, tab, page]);

  async function follow() {
    if (!profile || busy) return;

    setBusy(true);
    setError('');

    try {
      await communityApi.follow(id, !profile.following);
      setProfile(await communityProfileApi.profile(id));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to update connection.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="lc-root lcp-root">
    <Link className="lcp-back" to={`${base}/feed`}>
      <ArrowLeft size={18} /> Back to community
    </Link>

    {error && <div role="alert" className="lcp-error">{error}</div>}

    {loading ? <LoadingSkeleton kind="profile" label="Loading member profile..." />
    : !profile ? <div className="lcp-empty">Profile unavailable.</div>
    : <>
      <section className="lcp-header">
        <CommunityCover
          profile={profile}
          onChange={value => setProfile(current =>
            current ? { ...current, ...value } : current
          )}
        />

        <div className="lcp-identity">
          <div className="lcp-large-avatar">
            <MemberAvatar member={profile} />
          </div>

          <div className="lcp-person">
            <h1>{profile.name}
              {profile.verified && <BadgeCheck
                size={24}
                className="lcp-verified"
                aria-label="Verified tutor"
              />}
            </h1>
            <p>{profile.headline || (
              profile.role === 'tutor' ? 'Learning tutor' : 'Learning community member'
            )}</p>
            <span className="lcp-role">
              <GraduationCap size={16}/>
              {profile.role === 'tutor' ? 'Tutor' : 'Student'}
            </span>
          </div>

          {!profile.is_owner && <button
            className="lcp-primary"
            onClick={follow}
            disabled={busy}
          >
            <UserPlus size={17}/>
            {busy ? 'Updating...' : profile.following ? 'Following' : 'Follow member'}
          </button>}
        </div>

        <div className="lcp-stats">
          <button
            className="lcp-stat-link"
            onClick={() => setConnections('followers')}
            aria-haspopup="dialog"
          >
            <strong>{profile.follower_count || 0}</strong>
            <span>Followers</span>
          </button>

          <button
            className="lcp-stat-link"
            onClick={() => setConnections('following')}
            aria-haspopup="dialog"
          >
            <strong>{profile.following_count}</strong>
            <span>Following</span>
          </button>

          <div>
            <strong>{profile.contribution_count}</strong>
            <span>Contributions</span>
          </div>

          <div>
            <strong>{profile.showcase_count}</strong>
            <span>Showcases</span>
          </div>
        </div>

        {connections && <CommunityConnections
          profile={profile}
          initialTab={connections}
          onClose={() => setConnections(undefined)}
          onProfileChange={setProfile}
        />}
      </section>

      <nav className="lcp-tabs" aria-label="Member profile sections">
        {[
          ['overview', 'Overview'],
          ['posts', 'Contributions'],
          ['showcase', 'Showcases'],
        ].map(([value, label]) => <button
          key={value}
          className={tab === value ? 'active' : ''}
          onClick={() => { setTab(value); setPage(1); }}
        >{label}</button>)}
      </nav>

      {tab === 'overview' ? <div className="lcp-details">
        <section className="lcp-panel">
          <h3>About {profile.name.split(' ')[0]}</h3>
          <p>{profile.biography || 'This member has not added a biography yet.'}</p>
        </section>

        <section className="lcp-panel">
          <h3><Briefcase size={19}/> Professional background</h3>
          <p>{profile.headline || 'No professional headline added.'}</p>
          {profile.experience && <p>Experience: {profile.experience}</p>}
        </section>

        <section className="lcp-panel">
          <h3>Skills and expertise</h3>
          <div className="lcp-tags">
            {profile.skills?.length ? profile.skills.map((skill, index) =>
              <span key={index}>{skill.name} · {skill.level}</span>
            ) : <p>No skills listed yet.</p>}
          </div>
        </section>

        <section className="lcp-panel">
          <h3>Learning interests</h3>
          <div className="lcp-tags">
            {profile.interests?.length ? profile.interests.map((interest, index) =>
              <span key={index}>{interest}</span>
            ) : <p>No interests listed yet.</p>}
          </div>
        </section>
      </div> : <section className="lcp-panel">
        <h3>
          {tab === 'showcase' ? <LayoutGrid size={20}/> : <MessageSquare size={20}/>}
          {tab === 'showcase' ? 'Project showcases' : 'Community contributions'}
        </h3>

        {postError && <p role="alert">{postError}</p>}
        {postLoading ? <LoadingSkeleton kind="feed" label="Loading contributions..." />
        : !posts.length ? <p>No contributions to display yet.</p>
        : posts.map(post => <Link
          className="lcp-post-preview"
          key={post.id}
          to={`${base}/feed?post=${post.id}`}
        >
          <span>{post.category}</span>
          <h4>{post.title || post.body.slice(0, 85)}</h4>
          <p>{post.body.slice(0, 240)}</p>
          <small>{post.like_count} likes · {post.comment_count} comments</small>
        </Link>)}

        <div className="lcp-pagination">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page}</span>
          <button disabled={page * 20 >= count} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      </section>}
    </>}
  </div>;
}
