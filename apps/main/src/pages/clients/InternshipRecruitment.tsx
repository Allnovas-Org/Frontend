import { useEffect, useState } from "react";
import {
  ArrowLeft, ArrowRight, BriefcaseBusiness, CalendarDays,
  CheckCircle2, FileText, GraduationCap, Plus, Users,
} from "lucide-react";

import {
  recruitmentApi,
  type Candidate,
  type EmployerInternship,
  type InternshipDraft,
} from "../../services/client-internships.service";

import "./internship-recruitment.css";

const emptyDraft: InternshipDraft = {
  title: "",
  category: "",
  description: "",
  responsibilities: "",
  requirements: "",
  required_skills: [],
  location: "",
  work_mode: "remote",
  compensation_type: "paid",
  stipend_min: null,
  stipend_max: null,
  currency: "NGN",
  duration_weeks: 12,
  weekly_hours: 20,
  openings: 1,
  deadline: "",
};

const actions: Record<string, [string, string][]> = {
  submitted: [["review", "Begin review"], ["shortlist", "Shortlist"], ["reject", "Reject"]],
  under_review: [["shortlist", "Shortlist"], ["reject", "Reject"]],
  shortlisted: [["interview", "Invite to interview"], ["offer", "Make offer"], ["reject", "Reject"]],
  interview: [["offer", "Make offer"], ["reject", "Reject"]],
  offered: [["cancel", "Cancel offer"]],
  accepted: [["start", "Start placement"], ["cancel", "Cancel placement"]],
  in_progress: [["complete", "Complete placement"], ["cancel", "Cancel placement"]],
};

function errorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null) {
    const value = error as { message?: string; data?: unknown };
    if (value.data && typeof value.data === "object") {
      return Object.entries(value.data)
        .map(([key, item]) => `${key.replaceAll("_", " ")}: ${String(item)}`)
        .join(" · ");
    }
    if (value.message) return value.message;
  }
  return "The request could not be completed.";
}

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString(undefined, {
    day: "numeric", month: "short", year: "numeric",
  });

function localDate(value: string) {
  const date = new Date(value);
  return new Date(
    date.getTime() - date.getTimezoneOffset() * 60000,
  ).toISOString().slice(0, 16);
}

export default function InternshipRecruitment() {
  const [listings, setListings] = useState<EmployerInternship[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<EmployerInternship | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [candidateCount, setCandidateCount] = useState(0);
  const [candidatePage, setCandidatePage] = useState(1);
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [draft, setDraft] = useState<InternshipDraft>(emptyDraft);
  const [editing, setEditing] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [skills, setSkills] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [refresh, setRefresh] = useState(0);

  const selectedId = selected?.id;

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    recruitmentApi.list(page, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setListings(data.results);
          setTotal(data.count);
        }
      })
      .catch(error => {
        if (!controller.signal.aborted) setError(errorMessage(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page, refresh]);

  useEffect(() => {
    if (!selectedId) return;

    const controller = new AbortController();
    setCandidates([]);
    setCandidateCount(0);
    setLoading(true);

    recruitmentApi.candidates(
      selectedId, candidatePage, controller.signal,
    )
      .then(data => {
        if (!controller.signal.aborted) {
          setCandidates(data.results);
          setCandidateCount(data.count);
        }
      })
      .catch(error => {
        if (!controller.signal.aborted) setError(errorMessage(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [selectedId, candidatePage, refresh]);

  function field<K extends keyof InternshipDraft>(
    key: K, value: InternshipDraft[K],
  ) {
    setDraft(previous => ({ ...previous, [key]: value }));
  }

  function create() {
    setDraft({ ...emptyDraft });
    setSkills("");
    setEditing(null);
    setError("");
    setFormOpen(true);
  }

  function edit(item: EmployerInternship) {
    const values = Object.fromEntries(
      Object.keys(emptyDraft).map(key => [
        key, item[key as keyof InternshipDraft],
      ]),
    ) as unknown as InternshipDraft;

    setDraft({
      ...values,
      deadline: localDate(item.deadline),
    });

    setSkills(item.required_skills.join(", "));
    setEditing(item.id);
    setError("");
    setFormOpen(true);
  }

  async function saveDraft() {
    if (busy) return;
    setBusy(true);
    setError("");

    try {
      const payload: InternshipDraft = {
        ...draft,
        required_skills: skills.split(",").map(value => value.trim()).filter(Boolean),
        deadline: new Date(draft.deadline).toISOString(),
        stipend_min: draft.compensation_type === "paid" ? draft.stipend_min : null,
        stipend_max: draft.compensation_type === "paid" ? draft.stipend_max : null,
      };

      if (editing) await recruitmentApi.update(editing, payload);
      else await recruitmentApi.create(payload);

      setFormOpen(false);
      setNotice("Internship draft saved. Submit it for approval when ready.");
      setRefresh(value => value + 1);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function listingAction(item: EmployerInternship, action: "submit" | "close") {
    if (busy) return;

    if (!window.confirm(
      action === "submit"
        ? "Submit this internship for Allnova approval?"
        : "Close this internship to new applications?",
    )) return;

    setBusy(true);
    setError("");

    try {
      const updated = await recruitmentApi.listingAction(item.id, action);

      if (selected?.id === updated.id) setSelected(updated);

      setNotice(action === "submit" ? "Submitted for approval." : "Internship closed.");
      setRefresh(value => value + 1);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function openCandidate(id: string) {
    if (busy) return;
    setBusy(true);
    setError("");

    try {
      setCandidate(await recruitmentApi.candidate(id));
      setMessage("");
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function candidateAction(action: string, label: string) {
    if (!candidate || busy) return;
    if (!window.confirm(`${label} for ${candidate.candidate_name}?`)) return;

    setBusy(true);
    setError("");

    try {
      const updated = await recruitmentApi.candidateAction(
        candidate.id, action, message.trim(),
      );

      setCandidate(updated);
      setMessage("");
      setNotice("Application status updated.");
      setRefresh(value => value + 1);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="ir-root">
      <header className="ir-header">
        <div>
          <span className="ir-eyebrow">ALLNOVA TALENT ACQUISITION</span>
          <h1>Internship Recruitment</h1>
          <p>Build your team. Develop emerging talent.</p>
        </div>
        {!formOpen && !selected &&
          <button className="ir-primary" onClick={create}>
            <Plus size={18}/> Create internship
          </button>}
      </header>

      <section className="ir-hero">
        <div>
          <span>THE NEXT GENERATION OF TALENT</span>
          <h2>Great careers start with an opportunity.</h2>
          <p>Connect with learners, review applications and manage placements in one workspace.</p>
        </div>
        <GraduationCap size={90}/>
      </section>

      {error && <div className="ir-error" role="alert">{error}</div>}
      {notice && <div className="ir-notice" role="status">{notice}</div>}

      {formOpen ? (
        <form className="ir-panel ir-form" onSubmit={event => {
          event.preventDefault(); void saveDraft();
        }}>
          <button type="button" className="ir-secondary" disabled={busy} onClick={() => setFormOpen(false)}>
            <ArrowLeft size={16}/> Back to listings
          </button>
          <h2>{editing ? "Edit internship" : "Create an internship"}</h2>
          <p>All listings require Allnova approval before becoming visible to students.</p>

          <div className="ir-form-grid">
            <label>Internship title
              <input required maxLength={180} value={draft.title} onChange={e => field("title", e.target.value)}/>
            </label>
            <label>Category
              <input required maxLength={100} value={draft.category} onChange={e => field("category", e.target.value)}/>
            </label>
            <label>Location
              <input required maxLength={180} value={draft.location} onChange={e => field("location", e.target.value)}/>
            </label>
            <label>Work mode
              <select value={draft.work_mode} onChange={e => field("work_mode", e.target.value)}>
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">On-site</option>
              </select>
            </label>
          </div>

          <label>About the internship
            <textarea required minLength={50} maxLength={10000} rows={5} value={draft.description} onChange={e => field("description", e.target.value)}/>
          </label>
          <label>Responsibilities
            <textarea maxLength={8000} rows={4} value={draft.responsibilities} onChange={e => field("responsibilities", e.target.value)}/>
          </label>
          <label>Requirements
            <textarea maxLength={8000} rows={4} value={draft.requirements} onChange={e => field("requirements", e.target.value)}/>
          </label>
          <label>Required skills (comma separated)
            <input required maxLength={3000} value={skills} onChange={e => setSkills(e.target.value)} placeholder="React, TypeScript, Git"/>
          </label>

          <div className="ir-form-grid">
            <label>Compensation
              <select value={draft.compensation_type} onChange={e => field("compensation_type", e.target.value)}>
                <option value="paid">Paid</option>
                <option value="unpaid">Unpaid</option>
                <option value="negotiable">Negotiable</option>
              </select>
            </label>
            <label>Currency
              <select value={draft.currency} onChange={e => field("currency", e.target.value)}>
                {["NGN", "USD", "GBP", "EUR", "GHS", "KES"].map(value => <option key={value}>{value}</option>)}
              </select>
            </label>
            {draft.compensation_type === "paid" && <>
              <label>Minimum stipend
                <input required type="number" min="0.01" step="0.01" value={draft.stipend_min ?? ""} onChange={e => field("stipend_min", e.target.value || null)}/>
              </label>
              <label>Maximum stipend
                <input required type="number" min="0.01" step="0.01" value={draft.stipend_max ?? ""} onChange={e => field("stipend_max", e.target.value || null)}/>
              </label>
            </>}
            <label>Duration (weeks)
              <input required type="number" min={1} max={52} value={draft.duration_weeks} onChange={e => field("duration_weeks", Number(e.target.value))}/>
            </label>
            <label>Hours per week
              <input required type="number" min={1} max={48} value={draft.weekly_hours} onChange={e => field("weekly_hours", Number(e.target.value))}/>
            </label>
            <label>Available positions
              <input required type="number" min={1} max={100} value={draft.openings} onChange={e => field("openings", Number(e.target.value))}/>
            </label>
            <label>Application deadline
              <input required type="datetime-local" value={draft.deadline} onChange={e => field("deadline", e.target.value)}/>
            </label>
          </div>

          <p>For paid internships, explain the stipend payment frequency in the description.</p>
          <button className="ir-primary" disabled={busy}>
            {busy ? "Saving…" : "Save internship draft"} <ArrowRight size={16}/>
          </button>
        </form>
      ) : candidate ? (
        <section className="ir-panel">
          <button className="ir-secondary" disabled={busy} onClick={() => setCandidate(null)}>
            <ArrowLeft size={16}/> Back to applicants
          </button>
          <h2>{candidate.candidate_name}</h2>
          <p>{candidate.professional_headline}</p>
          <span className="ir-status">{candidate.status_label}</span>
          <h3>Candidate skills</h3>
          <div className="ir-skills">
            {candidate.candidate_skills.map(skill => <span key={skill}>{skill}</span>)}
          </div>
          <h3>Cover letter</h3>
          <p className="ir-preserve">{candidate.cover_letter}</p>
          {candidate.portfolio_url?.startsWith("https://") &&
            <a className="ir-link" href={candidate.portfolio_url} target="_blank" rel="noopener noreferrer">View candidate portfolio</a>}
          <h3>Application activity</h3>
          <div className="ir-history">
            {(candidate.history ?? []).map((event, index) =>
              <div key={index}>
                <CheckCircle2 size={18}/>
                <section>
                  <strong>{event.status.replaceAll("_", " ")}</strong>
                  <small>{formatDate(event.created_at)}</small>
                  <p className="ir-preserve">{event.message}</p>
                </section>
              </div>
            )}
          </div>
          {(actions[candidate.status] ?? []).length > 0 && <>
            <label className="ir-message">Message to candidate (optional)
              <textarea maxLength={2000} rows={4} value={message} onChange={e => setMessage(e.target.value)} placeholder="Provide an update, interview details or offer information."/>
            </label>
            <div className="ir-actions">
              {(actions[candidate.status] ?? []).map(([action, label]) =>
                <button key={action} disabled={busy} className={["reject", "cancel"].includes(action) ? "ir-secondary" : "ir-primary"} onClick={() => candidateAction(action, label)}>
                  {label}
                </button>
              )}
            </div>
          </>}
        </section>
      ) : selected ? (
        <section className="ir-panel">
          <button className="ir-secondary" disabled={busy} onClick={() => setSelected(null)}>
            <ArrowLeft size={16}/> All internships
          </button>
          <h2>{selected.title}</h2>
          <p>{selected.company_name}</p>
          <h3>Applicants · {candidateCount}</h3>
          {loading ? <p>Loading applicants…</p> : candidates.length === 0 ? (
            <div className="ir-empty"><Users size={36}/><h3>No applicants yet</h3><p>Applications will appear here after students apply.</p></div>
          ) : candidates.map(item =>
            <button key={item.id} className="ir-candidate" disabled={busy} onClick={() => openCandidate(item.id)}>
              <div className="ir-avatar">{item.candidate_name.slice(0, 2).toUpperCase()}</div>
              <div><strong>{item.candidate_name}</strong><small>{item.professional_headline || "Student applicant"}</small></div>
              <span className="ir-status">{item.status_label}</span>
              <ArrowRight size={17}/>
            </button>
          )}
          {candidateCount > 20 && <div className="ir-actions">
            <button className="ir-secondary" disabled={candidatePage === 1} onClick={() => setCandidatePage(value => value - 1)}>Previous</button>
            <span>Page {candidatePage}</span>
            <button className="ir-secondary" disabled={candidatePage * 20 >= candidateCount} onClick={() => setCandidatePage(value => value + 1)}>Next</button>
          </div>}
        </section>
      ) : (
        <>
          <section className="ir-stats">
            <article><BriefcaseBusiness/><span>Total listings</span><strong>{loading ? "—" : total}</strong></article>
            <article><CheckCircle2/><span>Published on this page</span><strong>{loading ? "—" : listings.filter(item => item.status === "published").length}</strong></article>
            <article><Users/><span>Applicants on this page</span><strong>{loading ? "—" : listings.reduce((sum, item) => sum + item.application_count, 0)}</strong></article>
            <article><FileText/><span>Pending review on this page</span><strong>{loading ? "—" : listings.filter(item => item.status === "pending").length}</strong></article>
          </section>
          <div className="ir-section-heading"><h2>Your internships</h2><span>{total} listings</span></div>
          {loading ? <div className="ir-panel">Loading your recruitment workspace…</div> :
            !error && listings.length === 0 ? (
              <div className="ir-empty">
                <BriefcaseBusiness size={42}/>
                <h3>Start building your talent pipeline</h3>
                <p>Create your first internship and submit it for Allnova approval.</p>
                <button className="ir-primary" onClick={create}><Plus size={17}/> Create internship</button>
              </div>
            ) : (
              <div className="ir-listings">
                {listings.map(item =>
                  <article className="ir-panel" key={item.id}>
                    <div className="ir-listing-top">
                      <span className="ir-avatar"><BriefcaseBusiness size={23}/></span>
                      <span className="ir-status">{item.status_label}</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.category} · {item.location} · {item.work_mode}</p>
                    <p><CalendarDays size={15}/> Deadline: {formatDate(item.deadline)}</p>
                    <p><Users size={15}/> {item.application_count} applicants · {item.openings} positions</p>
                    {item.review_feedback && <div className="ir-feedback">{item.review_feedback}</div>}
                    <div className="ir-actions">
                      {["draft", "rejected"].includes(item.status) && <>
                        <button className="ir-secondary" disabled={busy} onClick={() => edit(item)}>Edit</button>
                        <button className="ir-primary" disabled={busy} onClick={() => listingAction(item, "submit")}>Submit for review</button>
                      </>}
                      {["published", "closed"].includes(item.status) &&
                        <button className="ir-primary" onClick={() => {
                          setSelected(item); setCandidatePage(1); setError("");
                        }}>View applicants <ArrowRight size={16}/></button>}
                      {item.status === "published" &&
                        <button className="ir-secondary" disabled={busy} onClick={() => listingAction(item, "close")}>Close listing</button>}
                    </div>
                  </article>
                )}
              </div>
            )}
          {total > 20 && <div className="ir-actions">
            <button className="ir-secondary" disabled={page === 1} onClick={() => setPage(value => value - 1)}>Previous</button>
            <span>Page {page} of {Math.ceil(total / 20)}</span>
            <button className="ir-secondary" disabled={page * 20 >= total} onClick={() => setPage(value => value + 1)}>Next</button>
          </div>}
        </>
      )}
    </main>
  );
}
