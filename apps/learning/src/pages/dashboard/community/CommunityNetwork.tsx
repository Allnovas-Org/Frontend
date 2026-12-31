import { AllnovaSignatureArrow as ArrowRight } from "../../../../../../shared/ui/AllnovaArrows";
import AllnovaPremiumSelect from "../../../../../../shared/ui/PremiumSelect";
import { Link as WorkspaceLink } from 'react-router-dom';
import { useCommunityBase } from './CommunityMember';
import { MemberLink } from './CommunityMember';
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Briefcase, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Clock3, GraduationCap, MapPin, Plus, Sparkles, Users, X } from "lucide-react";

import {
  communityNetworkApi as api,
  type CommunityEvent,
  type Mentor,
  type Mentorship,
  type Opportunity,
} from '../../../shared/api/learningCommunity';

import './community-network.css';

type Role = 'student' | 'tutor';
type Section = 'events' | 'mentorship' | 'opportunities';

const message = (error: unknown) =>
  error instanceof Error ? error.message : 'Unable to complete this action.';

const date = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    dateStyle: 'medium', timeStyle: 'short',
  });

const kinds = [
  ['job', 'Full-time job'],
  ['internship', 'Internship'],
  ['freelance', 'Freelance project'],
  ['scholarship', 'Scholarship'],
  ['competition', 'Competition'],
  ['volunteer', 'Volunteering'],
];

function safeLink(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' &&
      !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

function Empty({ title, body }: { title: string; body: string }) {
  return <div className="lc-card lc-empty">
    <Sparkles size={32} />
    <h3>{title}</h3>
    <p>{body}</p>
  </div>;
}

function Pagination({
  page, count, change,
}: {
  page: number;
  count: number;
  change: (page: number) => void;
}) {
  if (count <= 20 && page === 1) return null;

  return <div className="lc-pagination">
    <button disabled={page <= 1} onClick={() => change(page - 1)}>
      <ChevronLeft size={16} /> Previous
    </button>
    <span>Page {page} of {Math.max(1, Math.ceil(count / 20))}</span>
    <button disabled={page * 20 >= count} onClick={() => change(page + 1)}>
      Next <ChevronRight size={16} />
    </button>
  </div>;
}

function Modal({
  title, children, close, busy,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  busy: boolean;
}) {
  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !busy) close();
    }
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [close, busy]);

  return <div className="lc-overlay"
    onClick={() => !busy && close()}>
    <section className="lc-modal" role="dialog"
      aria-modal="true" aria-label={title}
      onClick={event => event.stopPropagation()}>
      <div className="lc-modal-heading">
        <div>
          <span className="lc-overline">ALLNOVA COMMUNITY</span>
          <h2>{title}</h2>
        </div>
        <button className="lc-icon" disabled={busy}
          onClick={close} aria-label="Close"><X /></button>
      </div>
      {children}
    </section>
  </div>;
}

export function CommunityNetwork({
  role, section,
}: {
  role: Role;
  section: Section;
}) {
  return <NetworkContent key={`${role}-${section}`}
    role={role} section={section} />;
}

function NetworkContent({
  role, section,
}: {
  role: Role;
  section: Section;
}) {
  const workspaceBase = useCommunityBase();

  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [requests, setRequests] = useState<Mentorship[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [offering, setOffering] = useState<Mentor | null>(null);

  const [view, setView] = useState(
    section === 'events' ? 'upcoming' :
    section === 'mentorship' ? 'discover' : ''
  );

  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState('');
  const [target, setTarget] = useState<Mentor | null>(null);
  const [formError, setFormError] = useState('');

  const base = role === 'tutor'
    ? '/tutor/community' : '/dashboard/community';

  function refresh() {
    setRevision(value => value + 1);
  }

  function changeView(value: string) {
    setView(value);
    setPage(1);
  }

  function openModal(value: string) {
    setFormError('');
    setModal(value);
  }

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    setLoading(true);
    setError('');

    async function load() {
      try {
        if (section === 'events') {
          const result = await api.events(view, page, signal);
          if (signal.aborted) return;
          setEvents(result.results);
          setCount(result.count);
        } else if (section === 'opportunities') {
          const result = await api.opportunities(view, page, signal);
          if (signal.aborted) return;
          setOpportunities(result.results);
          setCount(result.count);
        } else {
          if (role === 'tutor') {
            const result = await api.myOffering(signal);
            if (signal.aborted) return;
            setOffering(result.offering);
          }

          if (view === 'requests') {
            const result = await api.mentorships(page, signal);
            if (signal.aborted) return;
            setRequests(result.results);
            setCount(result.count);
          } else {
            const result = await api.mentors(page, signal);
            if (signal.aborted) return;
            setMentors(result.results);
            setCount(result.count);
          }
        }
      } catch (error) {
        if (!signal.aborted) setError(message(error));
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }

    void load();

    return () => controller.abort();
  }, [section, role, view, page, revision]);

  async function action(
    callback: () => Promise<unknown>,
    success: string,
  ) {
    if (busy) return;

    setBusy(true);
    setFormError('');

    try {
      await callback();
      setModal('');
      setNotice(success);
      refresh();
    } catch (error) {
      if (modal) setFormError(message(error));
      else setNotice(message(error));
    } finally {
      setBusy(false);
    }
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const text = (key: string) =>
      String(data.get(key) || '').trim();

    if (modal === 'event') {
      const starts = new Date(text('starts_at'));
      const ends = new Date(text('ends_at'));

      if (!Number.isFinite(starts.getTime()) ||
          !Number.isFinite(ends.getTime()) ||
          starts.getTime() <= Date.now() ||
          ends <= starts) {
        setFormError('Choose a valid future start and end time.');
        return;
      }

      void action(() => api.createEvent({
        title: text('title'),
        description: text('description'),
        category: text('category'),
        starts_at: starts.toISOString(),
        ends_at: ends.toISOString(),
        capacity: Number(text('capacity')),
        meeting_url: text('meeting_url'),
      }), 'Your event has been published.');
    }

    if (modal === 'offering') {
      void action(() => api.saveOffering({
        headline: text('headline'),
        description: text('description'),
        expertise: text('expertise'),
        capacity: Number(text('capacity')),
        available: data.get('available') === 'on',
      }), 'Mentorship offering saved.');
    }

    if (modal === 'request' && target) {
      void action(() => api.requestMentor(
        target.id, text('message')
      ), 'Your mentorship request has been sent.');
    }

    if (modal === 'opportunity') {
      const deadline = text('deadline');

      if (deadline && !Number.isFinite(new Date(deadline).getTime())) {
        setFormError('Choose a valid application deadline.');
        return;
      }

      void action(() => api.createOpportunity({
        title: text('title'),
        body: text('body'),
        organization: text('organization'),
        opportunity_type: text('opportunity_type'),
        work_mode: text('work_mode'),
        location: text('location'),
        application_url: text('application_url'),
        deadline: deadline ? new Date(deadline).toISOString() : null,
      }), 'Your opportunity has been published.');
    }
  }

  const tabs = section === 'events'
    ? [
        ['upcoming', 'Upcoming'],
        ['registered', 'My registrations'],
        ...(role === 'tutor' ? [['mine', 'My events']] : []),
      ]
    : section === 'mentorship'
    ? [['discover', 'Discover mentors'], ['requests', 'My mentorships']]
    : [['', 'All opportunities'], ...kinds];

  return <div className="lcn-root">
    <div className="lcn-banner">
      <div>
        <span className="lc-overline">
          {section === 'events' ? 'LEARN LIVE' :
            section === 'mentorship' ? 'GROW WITH GUIDANCE' :
            'YOUR NEXT CHAPTER'}
        </span>

        <h3>{section === 'events' ? 'Make meaningful connections.' :
          section === 'mentorship' ? 'Learn from experience.' :
          'Discover your next opportunity.'}</h3>

        <p>{section === 'events'
          ? 'Join workshops, webinars and conversations with the community.'
          : section === 'mentorship'
          ? 'Connect with experienced tutors and build your skills with guidance.'
          : 'Explore jobs, internships and opportunities shared by the community.'}</p>
      </div>

      <div className="lcn-banner-icon" aria-hidden="true">
        {section === 'events' ? <CalendarDays size={45} /> :
          section === 'mentorship' ? <GraduationCap size={48} /> :
          <Briefcase size={45} />}
      </div>
    </div>

    <div className="lcn-toolbar">
      <div className="lcn-tabs">
        {tabs.map(([value, label]) =>
          <button key={value} className={view === value ? 'active' : ''}
            onClick={() => changeView(value)}>{label}</button>
        )}
      </div>

      {section === 'events' && role === 'tutor' &&
        <button className="lc-primary" onClick={() => openModal('event')}>
          <Plus size={17} /> Host event
        </button>}

      {section === 'mentorship' && role === 'tutor' &&
        <button className="lc-primary" disabled={loading || !!error}
          onClick={() => openModal('offering')}>
          <Plus size={17} /> {offering ? 'Manage offering' : 'Become a mentor'}
        </button>}

      {section === 'opportunities' &&
        <button className="lc-primary" onClick={() => openModal('opportunity')}>
          <Plus size={17} /> Post opportunity
        </button>}
    </div>

    {notice && <div className="lcn-notice" role="status">
      <span>{notice}</span>
      <button aria-label="Dismiss" onClick={() => setNotice('')}><X size={17} /></button>
    </div>}

    {section === 'mentorship' && role === 'tutor' && offering &&
      <div className="lc-card lcn-offering-summary">
        <div>
          <span className="lc-overline">YOUR MENTORSHIP OFFERING</span>
          <h3>{offering.headline}</h3>
          <p>{offering.active_mentees} active mentees · {offering.available_slots} available slots</p>
        </div>
        <span className="lcn-status">{offering.available ? 'Available' : 'Paused'}</span>
      </div>}

    {loading ? <div className="lc-loading">
      <div className="lc-skeleton" />
      <div className="lc-skeleton" />
    </div> : error ? <div className="lc-card lc-empty">
      <h3>Unable to load this section</h3>
      <p>{error}</p>
      <button className="lc-primary" onClick={refresh}>Try again</button>
    </div> : <>

      {section === 'events' && (
        events.length === 0
          ? <Empty title="No events in this view"
              body="New community workshops and discussions will appear here." />
          : <div className="lcn-grid">
            {events.map(item => {
              const link = safeLink(item.meeting_url);
              const started = Date.parse(item.starts_at) <= Date.now();

              return <article className="lc-card lcn-event" key={item.id}>
                <div className="lcn-event-cover">
                  <div className="lcn-date">
                    <strong>{new Date(item.starts_at).getDate()}</strong>
                    <span>{new Date(item.starts_at).toLocaleString(undefined, { month: 'short' })}</span>
                  </div>
                  <CalendarDays size={55} strokeWidth={1.1} />
                  <span className="lcn-cover-tag">{item.category}</span>
                </div>

                <div className="lcn-card-body">
                  <span className="lcn-status">
                    {item.cancelled ? 'Cancelled' :
                      item.is_owner ? 'Hosting' :
                      item.registered ? 'Registered' :
                      item.available_seats === 0 ? 'Fully booked' : 'Open event'}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>

                  <div className="lcn-meta"><Clock3 size={16} /> {date(item.starts_at)}</div>
                  <div className="lcn-meta"><Users size={16} /> Hosted by <MemberLink member={item.host} /></div>

                  <div className="lcn-capacity">
                    <span>{item.registered_count} / {item.capacity} registered</span>
                    <div><i style={{
                      width: `${Math.min(100, item.registered_count / item.capacity * 100)}%`
                    }} /></div>
                  </div>

                  <div className="lcn-actions">
                    {!item.cancelled && item.is_owner &&
                      <button className="lcn-secondary" disabled={busy}
                        onClick={() => {
                          if (window.confirm('Cancel this event for all attendees?')) {
                            void action(() => api.cancelEvent(item.id), 'Event cancelled.');
                          }
                        }}>Cancel event</button>}

                    {!item.cancelled && !item.is_owner &&
                      <button className={item.registered ? 'lcn-secondary' : 'lc-primary'}
                        disabled={busy || (!item.registered && (started || item.available_seats === 0))}
                        onClick={() => action(
                          () => api.register(item.id, !item.registered),
                          item.registered ? 'Registration cancelled.' : 'Your seat is reserved.'
                        )}>
                        {item.registered ? 'Cancel registration' :
                          started ? 'Registration closed' : 'Reserve a seat'}
                      </button>}

                    {link && <a className="lc-primary" href={link}
                      target="_blank" rel="noopener noreferrer">
                      Meeting link <ArrowUpRight size={15} />
                    </a>}
                  </div>
                </div>
              </article>;
            })}
          </div>
      )}

      {section === 'mentorship' && view === 'discover' && (
        mentors.length === 0
          ? <Empty title="Your mentorship journey starts here"
              body="Available tutor mentorship offerings will appear here." />
          : <div className="lcn-grid">
            {mentors.map(item => <article className="lc-card lcn-mentor" key={item.id}>
              <div className="lcn-mentor-top">
                <MemberLink member={item.tutor} avatar />
                <div>
                  <h3><MemberLink member={item.tutor} /></h3>
                  <span className="lcn-verified"><CheckCircle2 size={14} /> Verified tutor</span>
                </div>
              </div>
              <h3>{item.headline}</h3>
              <p>{item.description}</p>
              <div className="lcn-tags">
                {item.expertise.split(',').map((skill, index) =>
                  <span key={index}>{skill.trim()}</span>
                )}
              </div>
              <div className="lcn-meta">
                <Users size={16} /> {item.available_slots} available mentorship slots
              </div>
              {role === 'student' && <button className="lc-primary"
                disabled={busy || item.available_slots === 0}
                onClick={() => {
                  setTarget(item);
                  openModal('request');
                }}>
                Request mentorship <ArrowRight size={16} />
              </button>}
            </article>)}
          </div>
      )}

      {section === 'mentorship' && view === 'requests' && (
        requests.length === 0
          ? <Empty title="No mentorship requests yet"
              body="Your mentorship applications and active relationships will appear here." />
          : requests.map(item => <article className="lc-card lcn-request" key={item.id}>
            <div className="lcn-request-heading">
              <div>
                <span className="lc-overline">{item.headline}</span>
                <h3><MemberLink member={item.is_student ? item.tutor : item.student} /></h3>
              </div>
              <span className={`lcn-status ${item.status}`}>{item.status}</span>
            </div>
            <p>{item.message}</p>
            <div className="lcn-meta"><Clock3 size={15} /> {date(item.created_at)}</div>

            <div className="lcn-actions">
              {!item.is_student && item.status === 'pending' && <>
                <button className="lc-primary" disabled={busy}
                  onClick={() => action(
                    () => api.mentorshipStatus(item.id, 'accepted'),
                    'Mentorship accepted.'
                  )}>Accept request</button>
                <button className="lcn-secondary" disabled={busy}
                  onClick={() => action(
                    () => api.mentorshipStatus(item.id, 'declined'),
                    'Request declined.'
                  )}>Decline</button>
              </>}

              {['accepted', 'completed'].includes(item.status) && (
                <WorkspaceLink
                  className="lcp-primary"
                  to={`${workspaceBase}/mentorship/${item.id}`}
                >
                  {item.status === 'accepted' ? 'Open workspace' : 'View mentorship history'}
                </WorkspaceLink>
              )}
              {!item.is_student && item.status === 'accepted' &&
                <button className="lc-primary" disabled={busy}
                  onClick={() => action(
                    () => api.mentorshipStatus(item.id, 'completed'),
                    'Mentorship completed.'
                  )}>Mark completed</button>}

              {(item.status === 'accepted' ||
                (item.is_student && item.status === 'pending')) &&
                <button className="lcn-secondary" disabled={busy}
                  onClick={() => {
                    if (window.confirm(item.status === 'accepted' ? 'End this active mentorship? This cannot be undone.' : 'Cancel this mentorship request?')) {
                      void action(
                        () => api.mentorshipStatus(item.id, 'cancelled'),
                        'Mentorship cancelled.'
                      );
                    }
                  }}>Cancel</button>}
            </div>
          </article>)
      )}

      {section === 'opportunities' && (
        opportunities.length === 0
          ? <Empty title="No opportunities listed yet"
              body="New jobs, internships and other openings will appear here." />
          : opportunities.map(item => {
            const link = safeLink(item.application_url);

            return <article className="lc-card lcn-opportunity" key={item.id}>
              <div className="lcn-request-heading">
                <div className="lcn-organization">
                  <span className="lcn-avatar"><Briefcase size={24} /></span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.organization}</p>
                  </div>
                </div>
                <span className="lcn-status">{item.opportunity_type}</span>
              </div>

              <div className="lcn-tags">
                <span>{item.work_mode}</span>
                {item.location && <span><MapPin size={13} /> {item.location}</span>}
              </div>

              <p className="lcn-opportunity-body">{item.body}</p>

              {item.deadline && <div className="lcn-meta">
                <Clock3 size={16} /> Apply before {date(item.deadline)}
              </div>}

              <div className="lcn-meta">Shared by <MemberLink member={item.author} /></div>

              <div className="lcn-actions">
                {link && <a className="lc-primary" href={link}
                  target="_blank" rel="noopener noreferrer">
                  Apply externally <ArrowUpRight size={16} />
                </a>}
                <Link className="lcn-secondary" to={`${base}/feed?post=${item.id}`}>
                  View discussion <ArrowRight size={16} />
                </Link>
              </div>

              <small className="lcn-disclaimer">
                Community-submitted listing. Verify the organization before applying or sharing personal information.
              </small>
            </article>;
          })
      )}

      <Pagination page={page} count={count} change={setPage} />
    </>}

    {modal && <Modal busy={busy}
      close={() => setModal('')}
      title={modal === 'event' ? 'Host a community event' :
        modal === 'offering' ? 'Your mentorship offering' :
        modal === 'request' ? 'Request mentorship' :
        'Publish an opportunity'}>

      <form onSubmit={submit}>
        <fieldset disabled={busy} className="lcn-fields">
          {modal === 'event' && <>
            <label>Event title<input name="title" required maxLength={150} /></label>
            <label>Description<textarea name="description" required maxLength={5000} rows={4} /></label>
            <label>Event category<AllnovaPremiumSelect name="category">
              <option value="workshop">Workshop</option>
              <option value="webinar">Webinar</option>
              <option value="discussion">Live discussion</option>
              <option value="networking">Networking</option>
            </AllnovaPremiumSelect></label>
            <div className="lcn-form-grid">
              <label>Starts at<input type="datetime-local" name="starts_at" required /></label>
              <label>Ends at<input type="datetime-local" name="ends_at" required /></label>
            </div>
            <small>Times use your device's local timezone.</small>
            <label>Participant capacity<input type="number" name="capacity"
              min={1} max={1000} defaultValue={50} required /></label>
            <label>Private meeting link<input type="url" name="meeting_url"
              placeholder="https://..." required maxLength={500} /></label>
            <small>Only the host and registered participants receive the meeting link through Allnova.</small>
          </>}

          {modal === 'offering' && <>
            <label>Mentorship headline<input name="headline"
              defaultValue={offering?.headline || ''} required maxLength={150} /></label>
            <label>Expertise<input name="expertise"
              placeholder="React, UI design, Freelancing"
              defaultValue={offering?.expertise || ''} required maxLength={300} /></label>
            <label>How you can help<textarea name="description"
              defaultValue={offering?.description || ''} required maxLength={3000} rows={4} /></label>
            <label>Maximum active mentees<input type="number" name="capacity"
              min={1} max={20} defaultValue={offering?.capacity || 3} required /></label>
            <label className="lcn-checkbox">
              <input type="checkbox" name="available" defaultChecked={offering?.available ?? true} />
              Available for mentorship requests
            </label>
          </>}

          {modal === 'request' && <>
            <div className="lcn-meta"><GraduationCap size={20} /> {target && <MemberLink member={target.tutor} />}</div>
            <label>What would you like to learn?
              <textarea name="message" required maxLength={2000} rows={5}
                placeholder="Introduce yourself and describe your learning goals." />
            </label>
            <small>Only you and the selected tutor can view this request through the community interface.</small>
          </>}

          {modal === 'opportunity' && <>
            <label>Opportunity title<input name="title" required maxLength={150} /></label>
            <label>Organization<input name="organization" required maxLength={150} /></label>
            <div className="lcn-form-grid">
              <label>Type<AllnovaPremiumSelect name="opportunity_type">
                {kinds.map(([value, label]) =>
                  <option value={value} key={value}>{label}</option>)}
              </AllnovaPremiumSelect></label>
              <label>Work mode<AllnovaPremiumSelect name="work_mode">
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">On-site</option>
                <option value="other">Other</option>
              </AllnovaPremiumSelect></label>
            </div>
            <label>Location (optional)<input name="location" maxLength={150} /></label>
            <label>Description and requirements<textarea name="body"
              required maxLength={10000} rows={5} /></label>
            <label>Application link<input type="url" name="application_url"
              placeholder="https://..." required maxLength={500} /></label>
            <label>Deadline (optional)<input type="datetime-local" name="deadline" /></label>
          </>}

          {formError && <p className="lcn-form-error" role="alert">{formError}</p>}

          <button className="lc-primary" disabled={busy}>
            {busy ? 'Saving...' : modal === 'request' ? 'Send request' :
              modal === 'offering' ? 'Save offering' : 'Publish'}
            <ArrowRight size={17} />
          </button>
        </fieldset>
      </form>
    </Modal>}
  </div>;
}
