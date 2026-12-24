import { LoadingSkeleton } from '../../../shared/components/LoadingSkeleton'
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, CalendarDays, CheckCircle2,
  GraduationCap, Library, MessageCircle,
  RefreshCw, Send, Target,
} from 'lucide-react';

import {
  mentorshipWorkspaceApi as api,
  type MentorshipWorkspace as Workspace,
  type MentorshipActivity,
  type MentorshipActivityKind as Kind,
} from '../../../shared/api/learningCommunity';

import { useAuthSession } from '../../../shared/hooks/useAuthSession';
import { MemberLink, useCommunityBase } from './CommunityMember';

import './community-premium.css';
import './community-member.css';
import './mentorship-workspace.css';

const tabs = [
  { id: 'message', label: 'Conversation', icon: MessageCircle },
  { id: 'goal', label: 'Learning goals', icon: Target },
  { id: 'session', label: 'Sessions', icon: CalendarDays },
  { id: 'resource', label: 'Resources', icon: Library },
] as const;

function errorText(error: unknown) {
  return error instanceof Error
    ? error.message : 'Unable to complete your request.';
}

export function MentorshipWorkspace() {
  const { requestId } = useParams();
  const { session } = useAuthSession();

  return <WorkspaceContent
    key={`${session?.profile.id}:${requestId}`}
    id={requestId || ''}
  />;
}

function WorkspaceContent({ id }: { id: string }) {
  const base = useCommunityBase();

  const [workspace, setWorkspace] = useState<Workspace>();
  const [items, setItems] = useState<MentorshipActivity[]>([]);
  const [tab, setTab] = useState<Kind>('message');
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [url, setUrl] = useState('');
  const [date, setDate] = useState('');

  function refresh() {
    setRevision(value => value + 1);
  }

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError('');

    Promise.all([
      api.get(id, controller.signal),
      api.activities(id, tab, page, controller.signal),
    ]).then(([details, result]) => {
      if (controller.signal.aborted) return;
      setWorkspace(details);
      setItems(result.results);
      setCount(result.count);
    }).catch(error => {
      if (!controller.signal.aborted) {
        setWorkspace(undefined);
        setItems([]);
        setError(errorText(error));
      }
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });

    return () => controller.abort();
  }, [id, tab, page, revision]);

  function clearForm() {
    setTitle('');
    setBody('');
    setUrl('');
    setDate('');
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();

    if (busy || !workspace?.can_write) return;

    setBusy(true);
    setError('');

    try {
      await api.create(id, {
        kind: tab,
        body: body.trim(),
        ...(tab !== 'message' ? { title: title.trim() } : {}),
        ...(url ? { url: url.trim() } : {}),
        ...(tab === 'session' && date
          ? { scheduled_at: new Date(date).toISOString() }
          : {}),
      });

      clearForm();
      setPage(1);
      refresh();
    } catch (error) {
      setError(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  async function complete(item: MentorshipActivity) {
    if (busy || !workspace?.can_write) return;

    setBusy(true);

    try {
      await api.goal(id, item.id, !item.completed);
      refresh();
    } catch (error) {
      setError(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  const progress = workspace?.goal_count
    ? Math.round(workspace.completed_goals / workspace.goal_count * 100)
    : 0;

  return <div className="lc-root lmw-root">
    <Link className="lcp-back" to={`${base}/mentorship`}>
      <ArrowLeft size={18}/> Back to mentorship
    </Link>

    {error && <div className="lcp-error" role="alert">{error}</div>}

    {!workspace ? <div className="lcp-empty">
      {loading ? 'Opening your workspace...' : 'Workspace unavailable.'}
    </div> : <>
      <section className="lmw-hero">
        <div>
          <span>YOUR MENTORSHIP JOURNEY</span>
          <h1>{workspace.headline}</h1>
          <p>Learn together. Build confidence. Make progress.</p>
          <div className="lmw-participant">
            <MemberLink member={workspace.student} avatar/>
            <MemberLink member={workspace.tutor} avatar/>
            <MemberLink member={
              workspace.is_student ? workspace.tutor : workspace.student
            }/>
          </div>
        </div>
        <div className="lmw-hero-icon">
          <GraduationCap size={65}/>
          <span>{workspace.status === 'accepted'
            ? 'Active mentorship' : workspace.status}</span>
        </div>
      </section>

      <div className="lmw-stats">
        <div><Target size={22}/><strong>{progress}%</strong>
          <span>Goal progress</span></div>
        <div><CheckCircle2 size={22}/>
          <strong>{workspace.completed_goals}/{workspace.goal_count}</strong>
          <span>Goals achieved</span></div>
        <div><CalendarDays size={22}/>
          <strong>{workspace.session_count}</strong><span>Sessions</span></div>
        <div><Library size={22}/>
          <strong>{workspace.resource_count}</strong><span>Resources</span></div>
      </div>

      <nav className="lmw-tabs" aria-label="Mentorship workspace">
        {tabs.map(({ id, label, icon: Icon }) => <button
          key={id}
          disabled={busy}
          className={tab === id ? 'active' : ''}
          onClick={() => {
            setTab(id);
            setPage(1);
            clearForm();
            setItems([]);
          }}
        ><Icon size={18}/>{label}</button>)}

        <button aria-label="Refresh workspace" onClick={refresh}>
          <RefreshCw size={18}/>
        </button>
      </nav>

      {!workspace.can_write && <div className="lmw-readonly">
        This mentorship is read-only. Your available history is preserved.
      </div>}

      <section className="lmw-panel">
        <h2>{tabs.find(item => item.id === tab)?.label}</h2>

        {loading ? <LoadingSkeleton kind="feed" label="Loading workspace..." />
        : !items.length ? <div className="lmw-empty">
          <GraduationCap size={38}/>
          <h3>{tab === 'message' ? 'Start your conversation'
            : tab === 'goal' ? 'Set your first learning goal'
            : tab === 'session' ? 'Plan your first session'
            : 'Share something useful'}</h3>
          <p>Build your mentorship together, one step at a time.</p>
        </div> : <div className="lmw-items">
          {(tab === 'message' ? [...items].reverse() : items).map(item =>
            <article key={item.id}
              className={`lmw-item ${tab === 'message' && item.is_owner ? 'mine' : ''}`}>
              <div className="lmw-author">
                <MemberLink member={item.author} avatar/>
                <div>
                  <MemberLink member={item.author}/>
                  <small>{new Date(item.created_at).toLocaleString()}</small>
                </div>
              </div>

              {item.title && <h3>{item.title}</h3>}
              {item.body && <p>{item.body}</p>}

              {item.scheduled_at && <div className="lmw-date">
                <CalendarDays size={17}/>
                {new Date(item.scheduled_at).toLocaleString()}
              </div>}

              {item.url?.startsWith('https://') && <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
              >{tab === 'session' ? 'Open meeting link' : 'Open resource'}</a>}

              {tab === 'goal' && <button
                className="lmw-goal"
                disabled={busy || !workspace.can_write}
                onClick={() => complete(item)}
              >
                <CheckCircle2 size={18}/>
                {item.completed ? 'Completed · Reopen' : 'Mark complete'}
              </button>}
            </article>
          )}
        </div>}

        {count > 30 && <div className="lcp-pagination">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>Page {page}</span>
          <button disabled={page * 30 >= count} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>}

        {workspace.can_write && <form className="lmw-form" onSubmit={submit}>
          {tab !== 'message' && <label>
            Title
            <input required maxLength={150}
              value={title} onChange={event => setTitle(event.target.value)}
              placeholder="Give this a clear title"/>
          </label>}

          {tab === 'session' && <label>
            Session date and time (your local time)
            <input type="datetime-local" required value={date}
              onChange={event => setDate(event.target.value)}/>
          </label>}

          {(tab === 'session' || tab === 'resource') && <label>
            {tab === 'session' ? 'Meeting link (optional)' : 'Resource link'}
            <input type="url" required={tab === 'resource'} maxLength={500}
              value={url} onChange={event => setUrl(event.target.value)}
              placeholder="https://"/>
          </label>}

          <label>
            {tab === 'message' ? 'Your message' : 'Description'}
            <textarea required={tab === 'message'} maxLength={5000}
              value={body} onChange={event => setBody(event.target.value)}
              placeholder={tab === 'message'
                ? 'Write to your mentorship partner...'
                : 'Add helpful details...'}/>
          </label>

          <button className="lcp-primary" disabled={busy || loading}>
            <Send size={17}/>
            {busy ? 'Saving...' : tab === 'message' ? 'Send message'
              : tab === 'goal' ? 'Add learning goal'
              : tab === 'session' ? 'Schedule session' : 'Share resource'}
          </button>
        </form>}
      </section>
    </>}
  </div>;
}
