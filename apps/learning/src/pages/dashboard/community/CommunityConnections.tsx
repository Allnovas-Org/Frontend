import { useEffect, useRef, useState } from 'react';
import { Search, Users, X, UserPlus, Check } from 'lucide-react';

import {
  communityApi,
  communityProfileApi,
  type Member,
  type CommunityMemberProfile,
} from '../../../shared/api/learningCommunity';

import { MemberLink } from './CommunityMember';

type Direction = 'followers' | 'following';
type Connection = Member & { is_self: boolean };

type Props = {
  profile: CommunityMemberProfile;
  initialTab: Direction;
  onClose: () => void;
  onProfileChange: (profile: CommunityMemberProfile) => void;
};

export function CommunityConnections({
  profile,
  initialTab,
  onClose,
  onProfileChange,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  const [tab, setTab] = useState<Direction>(initialTab);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [members, setMembers] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    return () => {
      if (element?.open) element.close();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError('');

    const timer = window.setTimeout(() => {
      communityProfileApi.connections(
        profile.id, tab, page, search, controller.signal
      ).then(result => {
        if (controller.signal.aborted) return;

        setMembers(result.results);
        setCount(result.count);
        setPageSize(result.page_size);
      }).catch(error => {
        if (!controller.signal.aborted) {
          setError(error.message || 'Unable to load connections.');
        }
      }).finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    }, search ? 250 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [profile.id, tab, page, search, revision]);

  async function toggleFollow(member: Connection) {
    if (busy || member.is_self) return;

    const active = !member.following;

    setBusy(member.id);
    setError('');

    try {
      await communityApi.follow(member.id, active);

      setMembers(current => current.map(item =>
        item.id === member.id
          ? { ...item, following: active }
          : item
      ));

      try {
        const updated = await communityProfileApi.profile(profile.id);
        onProfileChange(updated);
      } catch {
        setError('Connection saved. Refresh to update profile counts.');
      }

      if (profile.is_owner && tab === 'following' && !active) {
        setPage(1);
        setRevision(value => value + 1);
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to update connection.'
      );
    } finally {
      setBusy(undefined);
    }
  }

  function changeTab(value: Direction) {
    if (value === tab) return;
    setTab(value);
    setSearch('');
    setPage(1);
    setMembers([]);
    setLoading(true);
  }

  return <dialog
    ref={dialog}
    className="lcp-connections-dialog"
    aria-labelledby="lcp-connections-title"
    onCancel={event => {
      event.preventDefault();
      if (!busy) onClose();
    }}
  >
    <header className="lcp-connections-heading">
      <div>
        <h2 id="lcp-connections-title">Connections</h2>
        <p>{profile.name}</p>
      </div>
      <button
        type="button"
        aria-label="Close connections"
        className="lcp-cover-close"
        disabled={Boolean(busy)}
        onClick={onClose}
      >
        <X size={20}/>
      </button>
    </header>

    <div className="lcp-connections-tabs">
      <button
        className={tab === 'followers' ? 'active' : ''}
        aria-pressed={tab === 'followers'}
        disabled={Boolean(busy)}
        onClick={() => changeTab('followers')}
      >
        Followers <span>{profile.follower_count || 0}</span>
      </button>
      <button
        className={tab === 'following' ? 'active' : ''}
        aria-pressed={tab === 'following'}
        disabled={Boolean(busy)}
        onClick={() => changeTab('following')}
      >
        Following <span>{profile.following_count}</span>
      </button>
    </div>

    <label className="lcp-connections-search">
      <Search size={18}/>
      <input
        aria-label="Search connections"
        placeholder="Search people..."
        maxLength={200}
        value={search}
        disabled={Boolean(busy)}
        onChange={event => {
          setSearch(event.target.value);
          setPage(1);
          setLoading(true);
        }}
      />
    </label>

    {error && <p role="alert" className="lcp-cover-error">
      {error}
    </p>}

    <div className="lcp-connections-list" aria-busy={loading}>
      {loading ? Array.from({ length: 3 }, (_, index) =>
        <div className="lcp-connection-skeleton" key={index}>
          <i/><div><b/><b/></div>
        </div>
      ) : !members.length ? <div className="lcp-connections-empty">
        <Users size={32}/>
        <strong>{search ? 'No matching members' : 'No connections yet'}</strong>
        <p>{search
          ? 'Try searching for another name.'
          : 'New connections will appear here.'}</p>
      </div> : members.map(member =>
        <div className="lcp-connection-row" key={member.id}>
          <MemberLink member={member} avatar/>

          <div className="lcp-connection-person">
            <MemberLink member={member}/>
            <small>
              {member.role === 'tutor' ? 'Tutor' : 'Learner'}
              {member.is_self ? ' · You' : ''}
            </small>
          </div>

          {!member.is_self && <button
            type="button"
            className={`lcp-connection-follow ${member.following ? 'following' : ''}`}
            disabled={Boolean(busy)}
            onClick={() => toggleFollow(member)}
          >
            {member.following ? <Check size={15}/> : <UserPlus size={15}/>}
            {busy === member.id
              ? 'Updating...'
              : member.following ? 'Following' : 'Follow'}
          </button>}
        </div>
      )}
    </div>

    {!loading && count > pageSize && <div className="lcp-pagination">
      <button
        disabled={page <= 1 || Boolean(busy)}
        onClick={() => setPage(value => value - 1)}
      >Previous</button>
      <span>Page {page} of {Math.ceil(count / pageSize)}</span>
      <button
        disabled={page * pageSize >= count || Boolean(busy)}
        onClick={() => setPage(value => value + 1)}
      >Next</button>
    </div>}
  </dialog>;
}
