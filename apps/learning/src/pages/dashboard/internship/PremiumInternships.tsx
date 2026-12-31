import { AllnovaSignatureArrow as ArrowRight, AllnovaSignatureArrow as ArrowUpRight } from "../../../../../../shared/ui/AllnovaArrows";
import AllnovaPremiumSelect from "../../../../../../shared/ui/PremiumSelect";
import { useEffect, useRef, useState } from "react";
import { Bookmark, BriefcaseBusiness, Building2, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Clock3, FileText, Globe2, GraduationCap, MapPin, Search, Sparkles, Target, X } from "lucide-react";

import {
  internshipApi,
  type Internship,
  type InternshipApplication,
  type InternshipStats,
} from "../../../shared/api/learningInternships";

import { useAuthSession } from "../../../shared/hooks/useAuthSession";
import "./premium-internships.css";

type Tab = "discover" | "saved" | "applications";

const errorText = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

const dateLabel = (value: string) =>
  new Date(value).toLocaleDateString(undefined, {
    day: "numeric", month: "short", year: "numeric",
  });

function stipend(role: Internship) {
  if (role.compensation_type === "unpaid") return "Unpaid";
  if (role.compensation_type === "negotiable") return "Negotiable";

  const format = (value: string) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: role.currency,
      maximumFractionDigits: 0,
    }).format(Number(value));

  if (!role.stipend_min) return "Paid internship";

  const min = format(role.stipend_min);

  return role.stipend_max && role.stipend_max !== role.stipend_min
    ? `${min} – ${format(role.stipend_max)}`
    : min;
}

function EmptyState({ tab }: { tab: Tab }) {
  return (
    <div className="pi-empty">
      <div className="pi-empty-icon">
        {tab === "saved" ? <Bookmark/> :
         tab === "applications" ? <FileText/> :
         <BriefcaseBusiness/>}
      </div>
      <h3>
        {tab === "saved" ? "Your shortlist starts here" :
         tab === "applications" ? "Your career journey starts here" :
         "No opportunities found"}
      </h3>
      <p>
        {tab === "saved" ? "Save internships you are interested in and revisit them here." :
         tab === "applications" ? "Your submitted applications and recruitment updates will appear here." :
         "Try changing your filters, or check back as new approved opportunities become available."}
      </p>
    </div>
  );
}

function RoleCard({
  role, busy, onSave, onOpen,
}: {
  role: Internship;
  busy: boolean;
  onSave: () => void;
  onOpen: () => void;
}) {
  return (
    <article className="pi-role">
      <div className="pi-role-top">
        <div className="pi-company-icon">
          {role.company_name.slice(0, 2).toUpperCase()}
        </div>
        <div className="pi-role-company">
          <span>{role.company_name}</span>
          <small>{role.category}</small>
        </div>
        <button
          type="button"
          className={`pi-icon-button ${role.saved ? "is-saved" : ""}`}
          aria-label={role.saved ? "Remove saved internship" : "Save internship"}
          aria-pressed={role.saved}
          disabled={busy}
          onClick={onSave}
        >
          <Bookmark size={19} fill={role.saved ? "currentColor" : "none"}/>
        </button>
      </div>

      <h3>{role.title}</h3>

      <div className="pi-meta">
        <span><MapPin size={14}/>{role.location}</span>
        <span><Globe2 size={14}/>{role.work_mode}</span>
        <span><Clock3 size={14}/>{role.duration_weeks} weeks</span>
      </div>

      <div className="pi-skills">
        {role.required_skills.slice(0, 4).map(skill =>
          <span key={skill}>{skill}</span>
        )}
        {role.required_skills.length > 4 &&
          <span>+{role.required_skills.length - 4}</span>}
      </div>

      <div className="pi-match">
        <div>
          <span><Target size={15}/> Skill alignment</span>
          <strong>
            {role.match_percent === null ? "Not assessed" : `${role.match_percent}%`}
          </strong>
        </div>
        {role.match_percent !== null &&
          <progress max={100} value={role.match_percent}/>}
      </div>

      <div className="pi-deadline">
        <CalendarDays size={15}/>
        {role.closing_soon ? "Closing soon · " : "Apply by "}
        {dateLabel(role.deadline)}
      </div>

      <div className="pi-role-footer">
        <div>
          <small>Compensation</small>
          <strong>{stipend(role)}</strong>
        </div>
        <button className="pi-primary" onClick={onOpen}>
          {role.applied ? "View role" : "View details"}
          <ArrowUpRight size={16}/>
        </button>
      </div>
    </article>
  );
}

function InternshipContent() {
  const [tab, setTab] = useState<Tab>("discover");
  const [stats, setStats] = useState<InternshipStats | null>(null);
  const [roles, setRoles] = useState<Internship[]>([]);
  const [applications, setApplications] = useState<InternshipApplication[]>([]);
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState("");
  const [compensation, setCompensation] = useState("");
  const [sort, setSort] = useState("recent");
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<Internship | null>(null);
  const [application, setApplication] = useState<InternshipApplication | null>(null);
  const [letter, setLetter] = useState("");
  const [portfolio, setPortfolio] = useState("");
  const [applying, setApplying] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const dialog = useRef<HTMLDialogElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const detailRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    internshipApi.dashboard(controller.signal)
      .then(setStats)
      .catch(error => {
        if (!controller.signal.aborted) setError(errorText(error));
      });

    return () => controller.abort();
  }, [refresh]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    const timer = window.setTimeout(async () => {
      try {
        if (tab === "applications") {
          const data = await internshipApi.applications(page, controller.signal);

          if (!controller.signal.aborted) {
            setApplications(data.results);
            setCount(data.count);
          }
        } else {
          const params = new URLSearchParams({
            page: String(page),
            folder: tab === "saved" ? "saved" : "all",
            search,
            work_mode: mode,
            compensation,
            sort,
          });

          const data = await internshipApi.list(params, controller.signal);

          if (!controller.signal.aborted) {
            setRoles(data.results);
            setCount(data.count);
          }
        }
      } catch (error) {
        if (!controller.signal.aborted) setError(errorText(error));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [tab, search, mode, compensation, sort, page, refresh]);

  useEffect(() => () => detailRequest.current?.abort(), []);

  function changeTab(value: Tab) {
    setTab(value);
    setPage(1);
    setNotice("");
  }

  function closeDialog() {
    detailRequest.current?.abort();
    dialog.current?.close();
    setSelected(null);
    setApplication(null);
    setApplying(false);
    setDetailError("");
  }

  async function openRole(id: string) {
    detailRequest.current?.abort();
    const controller = new AbortController();
    detailRequest.current = controller;

    setSelected(null);
    setApplication(null);
    setLetter("");
    setPortfolio("");
    setApplying(false);
    setDetailError("");
    setDetailLoading(true);
    dialog.current?.showModal();

    try {
      const data = await internshipApi.detail(id, controller.signal);
      if (!controller.signal.aborted) setSelected(data);
    } catch (error) {
      if (!controller.signal.aborted) setDetailError(errorText(error));
    } finally {
      if (!controller.signal.aborted) setDetailLoading(false);
    }
  }

  async function openApplication(id: string) {
    detailRequest.current?.abort();
    const controller = new AbortController();
    detailRequest.current = controller;

    setSelected(null);
    setApplication(null);
    setDetailError("");
    setDetailLoading(true);
    dialog.current?.showModal();

    try {
      const data = await internshipApi.application(id, controller.signal);
      if (!controller.signal.aborted) setApplication(data);
    } catch (error) {
      if (!controller.signal.aborted) setDetailError(errorText(error));
    } finally {
      if (!controller.signal.aborted) setDetailLoading(false);
    }
  }

  async function save(role: Internship) {
    if (busy) return;
    setBusy(true);
    setError("");

    try {
      await internshipApi.bookmark(role.id, !role.saved);

      setNotice(role.saved ? "Removed from saved internships." : "Internship saved.");
      setRefresh(value => value + 1);
    } catch (error) {
      setError(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  async function apply() {
    if (!selected || busy) return;

    setBusy(true);
    setDetailError("");

    try {
      const data = await internshipApi.apply(
        selected.id, letter.trim(), portfolio.trim(),
      );

      setSelected(null);
      setApplication(data);
      setApplying(false);
      setRefresh(value => value + 1);
      setNotice("Your application was submitted successfully.");
    } catch (error) {
      setDetailError(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  async function applicationAction(action: "withdraw" | "accept" | "decline") {
    if (!application || busy) return;

    if (!window.confirm(`Are you sure you want to ${action} this ${action === "withdraw" ? "application" : "offer"}?`)) return;

    setBusy(true);
    setDetailError("");

    try {
      setApplication(await internshipApi.action(application.id, action));
      setRefresh(value => value + 1);
    } catch (error) {
      setDetailError(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pi-root">
      <header className="pi-heading">
        <div>
          <span className="pi-eyebrow">YOUR CAREER JOURNEY</span>
          <h1>Internships</h1>
          <p>Build experience. Discover opportunities. Start your next chapter.</p>
        </div>
        <button className="pi-secondary" onClick={() => changeTab("applications")}>
          <FileText size={17}/> My applications
        </button>
      </header>

      <section className="pi-hero">
        <div className="pi-hero-copy">
          <span className="pi-hero-tag"><Sparkles size={14}/> LEARN. APPLY. GROW.</span>
          <h2>Real skills.<br/>Real opportunities.</h2>
          <p>Take your learning beyond the classroom and discover internships that align with your ambitions.</p>
          <button onClick={() => {
            changeTab("discover");
            results.current?.scrollIntoView({ behavior: "smooth" });
          }}>
            Explore internships <ArrowRight size={18}/>
          </button>
        </div>
        <div className="pi-hero-art" aria-hidden="true">
          <div className="pi-orbit pi-orbit-one"/>
          <div className="pi-orbit pi-orbit-two"/>
          <div className="pi-art-center"><BriefcaseBusiness size={66}/></div>
          <div className="pi-float pi-float-one"><GraduationCap size={24}/></div>
          <div className="pi-float pi-float-two"><Target size={24}/></div>
          <div className="pi-float pi-float-three"><Building2 size={24}/></div>
        </div>
      </section>

      <section className="pi-stats">
        {[
          { label: "Open opportunities", value: stats?.open_roles, icon: BriefcaseBusiness, note: `${stats?.new_this_week ?? 0} new this week` },
          { label: "Saved internships", value: stats?.saved_roles, icon: Bookmark, note: "Your personal shortlist" },
          { label: "Applications", value: stats?.applications, icon: FileText, note: `${stats?.under_review ?? 0} awaiting review` },
          { label: "Active placements", value: stats?.active_placements, icon: CheckCircle2, note: `${stats?.offers ?? 0} pending offers` },
        ].map(item =>
          <article key={item.label} className="pi-stat">
            <div className="pi-stat-icon"><item.icon size={20}/></div>
            <span>{item.label}</span>
            <strong>{item.value ?? "—"}</strong>
            <small>{stats ? item.note : "Loading statistics"}</small>
          </article>
        )}
      </section>

      {stats && !stats.has_profile_skills &&
        <div className="pi-tip">
          <Target size={22}/>
          <div>
            <strong>Make your profile work for you</strong>
            <p>Add your skills to your Learning profile to see personalized skill alignment.</p>
          </div>
          <a href="/dashboard/profile">Update profile <ArrowRight size={15}/></a>
        </div>}

      <section ref={results} className="pi-results">
        <div className="pi-tabs" role="tablist" aria-label="Internship sections">
          {([
            ["discover", "Discover", BriefcaseBusiness],
            ["saved", "Saved", Bookmark],
            ["applications", "Applications", FileText],
          ] as const).map(([key, label, Icon]) =>
            <button
              key={key}
              role="tab"
              aria-selected={tab === key}
              className={tab === key ? "active" : ""}
              onClick={() => changeTab(key)}
            >
              <Icon size={17}/>{label}
            </button>
          )}
        </div>

        {tab !== "applications" &&
          <div className="pi-filters">
            <label className="pi-search">
              <Search size={19}/>
              <input
                aria-label="Search internships"
                placeholder="Search roles, companies or skills"
                value={search}
                maxLength={100}
                onChange={event => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
              />
            </label>
            <AllnovaPremiumSelect aria-label="Work mode" value={mode} onChange={event => {
              setMode(event.target.value); setPage(1);
            }}>
              <option value="">All work modes</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">On-site</option>
            </AllnovaPremiumSelect>
            <AllnovaPremiumSelect aria-label="Compensation" value={compensation} onChange={event => {
              setCompensation(event.target.value); setPage(1);
            }}>
              <option value="">All compensation</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
              <option value="negotiable">Negotiable</option>
            </AllnovaPremiumSelect>
            <AllnovaPremiumSelect aria-label="Sort internships" value={sort} onChange={event => {
              setSort(event.target.value); setPage(1);
            }}>
              <option value="recent">Newest first</option>
              <option value="deadline">Closing soon</option>
            </AllnovaPremiumSelect>
          </div>}

        {notice && <div className="pi-notice" role="status">{notice}</div>}
        {error && <div className="pi-error" role="alert">
          {error}
          <button onClick={() => setRefresh(value => value + 1)}>Retry</button>
        </div>}

        <div className="pi-section-heading">
          <h2>{tab === "discover" ? "Explore opportunities" : tab === "saved" ? "Saved internships" : "Application tracker"}</h2>
          <span>{loading ? "Loading…" : `${count} results`}</span>
        </div>

        {loading ? (
          <div className="pi-grid" aria-label="Loading internships" aria-busy="true">
            {[1, 2, 3].map(value => <div key={value} className="pi-skeleton"/>)}
          </div>
        ) : !error && (
          tab === "applications" ? (
            applications.length ? (
              <div className="pi-application-list">
                {applications.map(item =>
                  <button className="pi-application-row" key={item.id} onClick={() => openApplication(item.id)}>
                    <div className="pi-company-icon"><FileText size={22}/></div>
                    <div>
                      <strong>{item.title}</strong>
                      <small>{item.company_name} · Applied {dateLabel(item.submitted_at)}</small>
                    </div>
                    <span className="pi-status">{item.status_label}</span>
                    <ChevronRight size={18}/>
                  </button>
                )}
              </div>
            ) : <EmptyState tab={tab}/>
          ) : roles.length ? (
            <div className="pi-grid">
              {roles.map(role =>
                <RoleCard key={role.id} role={role} busy={busy}
                  onSave={() => save(role)} onOpen={() => openRole(role.id)}/>
              )}
            </div>
          ) : <EmptyState tab={tab}/>
        )}

        {!loading && !error && count > 20 &&
          <div className="pi-pagination">
            <button disabled={page === 1} onClick={() => setPage(value => value - 1)}>
              <ChevronLeft size={18}/> Previous
            </button>
            <span>Page {page} of {Math.ceil(count / 20)}</span>
            <button disabled={page >= Math.ceil(count / 20)} onClick={() => setPage(value => value + 1)}>
              Next <ChevronRight size={18}/>
            </button>
          </div>}
      </section>

      <dialog ref={dialog} className="pi-dialog" onCancel={event => {
        event.preventDefault();
        if (!busy) closeDialog();
      }}>
        <div className="pi-dialog-inner">
          <button className="pi-close pi-icon-button" aria-label="Close details" disabled={busy} onClick={closeDialog}><X/></button>

          {detailLoading && <div className="pi-skeleton"/>}
          {detailError && <div className="pi-error" role="alert">{detailError}</div>}

          {selected && <>
            <span className="pi-eyebrow">{selected.company_name}</span>
            <h2>{selected.title}</h2>
            <div className="pi-meta">
              <span><MapPin size={15}/>{selected.location}</span>
              <span><Clock3 size={15}/>{selected.weekly_hours} hours/week</span>
            </div>
            <div className="pi-detail-pay">{stipend(selected)}</div>
            <h3>About this opportunity</h3>
            <p className="pi-preserve">{selected.description}</p>
            {selected.responsibilities && <>
              <h3>Responsibilities</h3>
              <p className="pi-preserve">{selected.responsibilities}</p>
            </>}
            {selected.requirements && <>
              <h3>Requirements</h3>
              <p className="pi-preserve">{selected.requirements}</p>
            </>}
            <h3>Required skills</h3>
            <div className="pi-skills">{selected.required_skills.map(skill => <span key={skill}>{skill}</span>)}</div>
            {selected.match_percent !== null && <>
              <h3>Your skill alignment: {selected.match_percent}%</h3>
              <p>Based on the skills listed in your profile, not a hiring probability.</p>
              {selected.missing_skills.length > 0 && <p>Skills to develop: {selected.missing_skills.join(", ")}</p>}
            </>}
            <p>Application deadline: {dateLabel(selected.deadline)}</p>

            {selected.applied ? (
              <div className="pi-notice">You have already applied to this opportunity.</div>
            ) : applying ? (
              <form className="pi-form" onSubmit={event => {
                event.preventDefault(); void apply();
              }}>
                <h3>Submit your application</h3>
                <label>Cover letter
                  <textarea required minLength={30} maxLength={5000}
                    rows={6} value={letter}
                    onChange={event => setLetter(event.target.value)}
                    placeholder="Tell the employer why you are interested and what you can contribute."/>
                </label>
                <small>{letter.length}/5000 characters</small>
                <label>Portfolio link (optional)
                  <input type="url" maxLength={500} value={portfolio}
                    onChange={event => setPortfolio(event.target.value)}
                    placeholder="https://"/>
                </label>
                <p>Your application and profile skills will be shared with this employer.</p>
                <button className="pi-primary" disabled={busy || letter.trim().length < 30}>
                  {busy ? "Submitting…" : "Submit application"} <ArrowRight size={17}/>
                </button>
              </form>
            ) : <button className="pi-primary" onClick={() => setApplying(true)}>Apply for internship <ArrowRight size={17}/></button>}
          </>}

          {application && <>
            <span className="pi-eyebrow">APPLICATION TRACKER</span>
            <h2>{application.title}</h2>
            <p>{application.company_name}</p>
            <span className="pi-status">{application.status_label}</span>
            <h3>Application activity</h3>
            <div className="pi-timeline">
              {[...(application.history ?? [])].reverse().map((event, index) =>
                <div key={`${event.created_at}-${index}`}>
                  <CheckCircle2 size={19}/>
                  <section>
                    <strong>{event.status.replaceAll("_", " ")}</strong>
                    <small>{dateLabel(event.created_at)}</small>
                    {event.message && <p className="pi-preserve">{event.message}</p>}
                  </section>
                </div>
              )}
            </div>
            <div className="pi-action-row">
              {["submitted", "under_review", "shortlisted", "interview"].includes(application.status) &&
                <button className="pi-secondary" disabled={busy} onClick={() => applicationAction("withdraw")}>Withdraw application</button>}
              {application.status === "offered" && <>
                <button className="pi-primary" disabled={busy} onClick={() => applicationAction("accept")}>Accept offer</button>
                <button className="pi-secondary" disabled={busy} onClick={() => applicationAction("decline")}>Decline offer</button>
              </>}
            </div>
          </>}
        </div>
      </dialog>
    </div>
  );
}

export default function PremiumInternships() {
  const { session } = useAuthSession();

  if (!session) return null;

  return <InternshipContent key={String(session.profile.id)}/>;
}
