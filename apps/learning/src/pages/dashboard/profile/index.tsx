import { AllnovaSignatureArrow as ArrowUpRight } from "../../../../../../shared/ui/AllnovaArrows";
import AllnovaPremiumSelect from "../../../../../../shared/ui/PremiumSelect";
import { LoadingSkeleton } from '../../../shared/components/LoadingSkeleton'
import { useState, useRef, useEffect, type FormEvent } from "react";
import { Check, Download, ExternalLink, MapPin, Pencil, Share2, UserRound, Camera } from "lucide-react";
import { Link } from "react-router-dom";
import { StudentCover } from "./StudentCover";
import { useAuthSession } from "../../../shared/hooks/useAuthSession";
import "./student-profile.css";
import { useStudentProfile } from "../../../shared/context/studentProfileContext";
import {
  studentProfileApi,
  type StudentProfileFields,
  type StudentProfileRecord,
  type SkillLevel,
  type OpportunityPreference,
  type WorkPreference,
} from "../../../shared/api/studentProfile";


const opportunityLabels: Record<OpportunityPreference, string> = {
  internships: "Open to internships",
  volunteering: "Open to volunteer",
  freelance: "Open to freelance opportunities",
  not_looking: "Not looking right now",
};

const workLabels: Record<WorkPreference, string> = {
  remote: "Remote",
  hybrid: "Hybrid",
  on_site: "On-site",
};

const inputClass =
  "mt-2 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[#7800B3]";

export function ProfilePage() {
  const { profile } = useStudentProfile();
  const { session } = useAuthSession();

  if (!profile) {
    return <LoadingSkeleton kind="profile" label="Loading your profile..." />;
  }

  return <StudentProfileEditor
    key={String(session?.profile.id ?? "")}
    profile={profile}
  />;
}

function StudentProfileEditor({
  profile,
}: {
  profile: StudentProfileRecord;
}) {
  const { photo, acceptProfile, photoError } = useStudentProfile();

  type EditSection = "all" | "personal" | "about" | "preferences" | "skills";

  const [editingSection, setEditingSection] = useState<EditSection | null>(null);
  const isEditing = editingSection !== null;
  const editingPersonal = editingSection === "all" || editingSection === "personal";
  const editingAbout = editingSection === "all" || editingSection === "about";
  const editingPreferences = editingSection === "all" || editingSection === "preferences";
  const editingSkills = editingSection === "all" || editingSection === "skills";
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<StudentProfileFields>(profile);
  const [interestText, setInterestText] = useState(profile.interests.join(", "));
  const lock = useRef(false);
  const photoInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!editingSection || editingSection === "all") return;

    const editor = document.querySelector(
      `[data-profile-editor="${editingSection}"]`
    );

    if (editor) {
      editor.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });

      const field = editor.querySelector<HTMLElement>(
        "input:not([type=hidden]), textarea, select"
      );

      field?.focus({ preventScroll: true });
    }
  }, [editingSection]);

  const about = editingAbout ? draft.biography : profile.biography;

  const skills = (editingSkills ? draft.skills : profile.skills)
    .map(skill => [skill.name, skill.level]);

  function update<K extends keyof StudentProfileFields>(
    key: K,
    value: StudentProfileFields[K],
  ) {
    setDraft(current => ({ ...current, [key]: value }));
  }

  function setAbout(value: string) {
    update("biography", value);
  }

  function setSkills(
    change: (current: string[][]) => string[][],
  ) {
    setDraft(current => ({
      ...current,
      skills: change(
        current.skills.map(skill => [skill.name, skill.level])
      ).map(([name, level]) => ({
        name,
        level: level as SkillLevel,
      })),
    }));
  }

  function startEditing(section: EditSection = "all") {
    setDraft(profile);
    setInterestText(profile.interests.join(", "));
    setSavedNotice(false);
    setError("");
    setEditingSection(section);
  }

  function cancelEditing() {
    setDraft(profile);
    setInterestText(profile.interests.join(", "));
    setError("");
    setEditingSection(null);
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (lock.current) return;

    lock.current = true;
    setBusy(true);
    setError("");
    setSavedNotice(false);

    try {
      const fields: Partial<StudentProfileFields> = {
        first_name: draft.first_name.trim(),
        last_name: draft.last_name.trim(),
        location: draft.location.trim(),
        professional_headline: draft.professional_headline.trim(),
        biography: draft.biography.trim(),
        career_goal: draft.career_goal.trim(),
        linkedin_url: draft.linkedin_url.trim(),
        github_url: draft.github_url.trim(),
        skills: draft.skills.map(skill => ({
          ...skill,
          name: skill.name.trim(),
        })).filter(skill => skill.name),
        interests: interestText.split(",")
          .map(value => value.trim()).filter(Boolean),
        opportunity_preferences: draft.opportunity_preferences,
        work_preferences: draft.work_preferences,
      };

      const groups: Record<EditSection, (keyof StudentProfileFields)[]> = {
        all: Object.keys(fields) as (keyof StudentProfileFields)[],
        personal: ["first_name", "last_name", "location", "professional_headline", "github_url", "linkedin_url"],
        about: ["biography"],
        preferences: ["career_goal", "interests", "opportunity_preferences", "work_preferences"],
        skills: ["skills"],
      };

      const selected = Object.fromEntries(
        groups[editingSection || "all"].map(key => [key, fields[key]])
      ) as Partial<StudentProfileFields>;

      const record = await studentProfileApi.save(selected);

      acceptProfile(record);
      setDraft(record);
      setEditingSection(null);
      setSavedNotice(true);
    } catch (cause) {
      setError(cause instanceof Error
        ? cause.message
        : "Unable to save your profile.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  async function changePhoto(file?: File) {
    if (!file || lock.current) return;

    lock.current = true;
    setBusy(true);
    setError("");

    try {
      acceptProfile(
        await studentProfileApi.uploadPhoto(file),
        true,
      );
    } catch (cause) {
      setError(cause instanceof Error
        ? cause.message
        : "Unable to upload your photo.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  async function removePhoto() {
    if (lock.current) return;

    lock.current = true;
    setBusy(true);
    setError("");

    try {
      acceptProfile(
        await studentProfileApi.removePhoto(),
        true,
      );
    } catch (cause) {
      setError(cause instanceof Error
        ? cause.message
        : "Unable to remove your photo.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function editButton(section: EditSection, label: string) {
    return (
      <button
        type="button"
        disabled={busy || isEditing}
        onClick={() => startEditing(section)}
        aria-label={label}
        title={label}
        className="inline-flex items-center gap-2 rounded-lg border border-violet-100 bg-violet-50 px-3 py-2 text-sm font-medium text-[#7800B3] transition hover:bg-violet-100 disabled:opacity-40"
      >
        <Pencil size={14} />
        <span>Edit</span>
      </button>
    );
  }

  function saveControls() {
    return (
      <div className="mt-5 flex justify-end gap-2 border-t border-gray-100 pt-4">
        <button type="button" onClick={cancelEditing}
          className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50">
          Cancel
        </button>
        <button type="submit"
          className="rounded-lg bg-[#7800B3] px-4 py-2 text-sm font-semibold text-white hover:bg-[#610895]">
          {busy ? "Saving..." : "Save changes"}
        </button>
      </div>
    );
  }

  return (
    <div className="student-profile-page mx-auto max-w-5xl pb-10" aria-busy={busy}>
      {error && (
        <p role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </p>
      )}
      {savedNotice && (
        <p role="status" className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <Check size={17} /> Profile updated successfully.
        </p>
      )}
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#7800B3]">Your learning identity</p>
          <h1 className="mt-1 text-2xl font-bold text-gray-950">My profile</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled title="Public profile sharing is not available yet" className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            <Share2 size={15} /> Share
          </button>
          <button type="button" disabled title="CV generation is not available yet" className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            <Download size={15} /> Download CV
          </button>
          <button type="button" disabled={busy} onClick={() => isEditing ? cancelEditing() : startEditing()} className="inline-flex items-center gap-2 rounded-lg bg-gray-950 px-3 py-2 text-sm font-semibold text-white hover:bg-gray-800">
            <Pencil size={14} /> {isEditing ? "Cancel edit" : "Edit profile"}
          </button>
        </div>
      </header>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <StudentCover />
        <div className="px-5 pb-5 sm:px-7">
          <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
            <div className="relative z-10">
              {photo ? (
                <img src={photo} alt="Your profile" className="h-24 w-24 sm:h-28 sm:w-28 rounded-2xl border-4 border-white object-cover shadow-sm" />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-violet-50 text-[#7800B3] shadow-sm">
                  <UserRound size={30} />
                </div>
              )}
              <input
                ref={photoInput}
                type="file"
                accept="image/jpeg,image/png"
                hidden
                disabled={busy}
                onChange={event => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  void changePhoto(file);
                }}
              />
              <button
                type="button"
                disabled={busy}
                aria-label="Change profile photo"
                title="Change profile photo"
                onClick={() => photoInput.current?.click()}
                className="absolute bottom-0 right-0 rounded-full border-2 border-white bg-[#7800B3] p-2 text-white shadow-md hover:bg-[#610895]"
              >
                <Camera size={15} />
              </button>
            </div>
            <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Student
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <button type="button" disabled={busy}
              onClick={() => photoInput.current?.click()}
              className="text-xs font-medium text-[#7800B3] hover:underline">
              {profile.has_photo ? "Change photo" : "Add profile photo"}
            </button>
            {profile.has_photo && (
              <button type="button" disabled={busy}
                onClick={() => {
                  if (window.confirm("Remove your profile photo?")) void removePhoto();
                }}
                className="text-xs text-gray-500 hover:text-rose-600 hover:underline">
                Remove photo
              </button>
            )}
          </div>
          {photoError && <p className="mt-2 text-xs text-gray-500">{photoError}</p>}
          <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-950">{[profile.first_name, profile.last_name].filter(Boolean).join(" ") || "Student"}</h2>
              <p className="mt-1 text-sm text-gray-600">{profile.professional_headline || "Student"}</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-gray-500"><MapPin size={13} /> {profile.location || "Location not added"}</p>
              <div className="mt-4 max-w-xs">
                <div className="flex items-center justify-between gap-6 text-xs font-medium text-gray-500">
                  <span>Profile strength</span>
                  <span className="font-semibold text-[#7800B3]">{profile.completion_percentage}%</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-violet-100">
                  <div className="h-full rounded-full bg-[#7800B3] transition-all duration-500"
                    style={{ width: `${Math.max(0, Math.min(100, profile.completion_percentage))}%` }} />
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {editButton("personal", "Edit personal information")}
              {profile.github_url && <a href={profile.github_url} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:text-[#7800B3]"><ExternalLink size={17} /></a>}
              {profile.linkedin_url && <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:text-[#7800B3]"><ExternalLink size={17} /></a>}
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-gray-800">Opportunity preferences</h3>
            {editButton("preferences", "Edit opportunity preferences")}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {[...profile.opportunity_preferences.map(value => opportunityLabels[value]), ...profile.work_preferences.map(value => workLabels[value])].map((item) => (
              <span key={item} className="rounded-full border border-violet-200 px-3 py-1 text-xs text-violet-800">{item}</span>
            ))}
          </div>
        </div>
      </section>

      <form onSubmit={saveProfile} className="mt-4 space-y-4">
        <fieldset disabled={busy} className="space-y-4">
        {editingPersonal && (
          <section data-profile-editor="personal" className="rounded-2xl border border-violet-200 bg-white p-5 sm:p-6">
            <h2 className="font-bold text-gray-900">Personal information</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {([
                ["first_name", "First name", 150],
                ["last_name", "Last name", 150],
                ["location", "Location", 255],
                ["professional_headline", "Professional headline", 150],
                ["github_url", "GitHub profile", 500],
                ["linkedin_url", "LinkedIn profile", 500],
              ] as const).map(([key, label, limit]) => (
                <label key={key} className="text-sm font-medium text-gray-700">
                  {label}
                  <input
                    required={key === "first_name" || key === "last_name"}
                    type={key.endsWith("_url") ? "url" : "text"}
                    maxLength={limit}
                    value={draft[key]}
                    onChange={event => update(key, event.target.value)}
                    className={inputClass}
                  />
                </label>
              ))}
            </div>
            <p className="mt-4 text-xs text-gray-500">{profile.email}</p>

            {editingSection === "personal" && saveControls()}
          </section>
        )}
        <section data-profile-editor="about" className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-900">About</h2>
            {editingAbout
              ? <span className="text-xs text-[#7800B3]">Editing</span>
              : editButton("about", "Edit biography")}
          </div>
          {editingAbout ? (
            <textarea maxLength={3000} value={about} onChange={(event) => setAbout(event.target.value)} rows={4} className="mt-3 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm leading-6 text-gray-700 outline-none focus:border-[#7800B3]" />
          ) : (
            <>
              <p className="mt-3 text-sm leading-6 text-gray-600">{about || "No biography added yet."}</p>
              <div className="mt-4 flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-gray-800">Career goal & interests</h3>
                {editButton("preferences", "Edit career goal and interests")}
              </div>
              <p className="mt-1 text-sm text-gray-600">{profile.career_goal || "No career goal added yet."}</p>
              <h3 className="mt-4 text-sm font-semibold text-gray-800">Interests</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {profile.interests.map((item) => (
                  <span key={item} className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-700">{item}</span>
                ))}
              </div>
            </>
          )}
          {editingSection === "about" && saveControls()}
        </section>

        {editingPreferences && (
          <section data-profile-editor="preferences" className="rounded-2xl border border-violet-200 bg-white p-5 sm:p-6">
            <h2 className="font-bold text-gray-900">Career preferences</h2>

            <label className="mt-4 block text-sm font-medium text-gray-700">
              Career goal
              <textarea
                rows={3}
                maxLength={1000}
                value={draft.career_goal}
                onChange={event => update("career_goal", event.target.value)}
                className={inputClass}
              />
            </label>

            <label className="mt-4 block text-sm font-medium text-gray-700">
              Interests
              <textarea
                rows={3}
                value={interestText}
                onChange={event => setInterestText(event.target.value)}
                placeholder="Separate interests with commas"
                className={inputClass}
              />
            </label>

            <h3 className="mt-4 text-sm font-semibold text-gray-800">Opportunities</h3>

            <div className="mt-2 flex flex-wrap gap-3">
              {(Object.keys(opportunityLabels) as OpportunityPreference[]).map(value => (
                <label key={value} className="flex items-center gap-2 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    checked={draft.opportunity_preferences.includes(value)}
                    onChange={event => update(
                      "opportunity_preferences",
                      event.target.checked
                        ? value === "not_looking"
                          ? ["not_looking"]
                          : [...draft.opportunity_preferences.filter(item => item !== "not_looking"), value]
                        : draft.opportunity_preferences.filter(item => item !== value),
                    )}
                  />
                  {opportunityLabels[value]}
                </label>
              ))}
            </div>

            <h3 className="mt-4 text-sm font-semibold text-gray-800">Work preferences</h3>

            <div className="mt-2 flex flex-wrap gap-3">
              {(Object.keys(workLabels) as WorkPreference[]).map(value => (
                <label key={value} className="flex items-center gap-2 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    checked={draft.work_preferences.includes(value)}
                    onChange={event => update(
                      "work_preferences",
                      event.target.checked
                        ? [...draft.work_preferences, value]
                        : draft.work_preferences.filter(item => item !== value),
                    )}
                  />
                  {workLabels[value]}
                </label>
              ))}
            </div>
            {editingSection === "preferences" && saveControls()}
          </section>
        )}

        <section data-profile-editor="skills" className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><h2 className="font-bold text-gray-900">Skills & technologies</h2><p className="mt-1 text-xs text-gray-500">{skills.length} skills added</p></div>
            {!editingSkills && editButton("skills", "Edit skills")}
          </div>
          {editingSkills ? (
            <div className="mt-4 space-y-2">
              {skills.map(([skill, level], index) => (
                <div key={index} className="grid gap-2 sm:grid-cols-[1fr_160px_auto]">
                  <input aria-label={`Skill ${index + 1}`} maxLength={100} value={skill} onChange={(event) => setSkills((current) => current.map((item, itemIndex) => itemIndex === index ? [event.target.value, item[1]] : item))} className="h-10 rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-[#7800B3]" />
                  <AllnovaPremiumSelect aria-label={`Skill level ${index + 1}`} value={level} onChange={(event) => setSkills((current) => current.map((item, itemIndex) => itemIndex === index ? [item[0], event.target.value] : item))} className="h-10 rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-[#7800B3]">
                    {["Beginner", "Intermediate", "Advanced", "Expert"].map((option) => <option key={option}>{option}</option>)}
                  </AllnovaPremiumSelect>
                  <button type="button" onClick={() => setSkills((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove ${skill}`} className="rounded-lg px-3 text-rose-600 hover:bg-rose-50">Remove</button>
                </div>
              ))}
              <button type="button" disabled={skills.length >= 50} onClick={() => setSkills((current) => [...current, ["", "Beginner"]])} className="w-full rounded-lg border border-dashed border-gray-300 py-2 text-sm font-medium text-gray-600 hover:border-violet-300 hover:text-[#7800B3]">+ Add skill</button>
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              {skills.map(([skill, level]) => (
                <span key={skill} className="inline-flex items-center gap-2 rounded-lg bg-violet-50 px-3 py-2 text-sm text-violet-900">
                  {skill}<span className="rounded-full bg-white px-2 py-0.5 text-[10px] text-gray-500">{level}</span>
                </span>
              ))}
            </div>
          )}
          {editingSkills && saveControls()}
        </section>
        </fieldset>
      </form>

      <section className="mt-4 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between"><div><h2 className="font-bold text-gray-900">Projects</h2><p className="mt-1 text-xs text-gray-500">A few things I’ve been building</p></div><Link to="/dashboard/community/showcase" className="text-sm font-semibold text-[#7800B3] hover:underline">View showcase</Link></div>
        <div className="mt-4 rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
          Your published projects will appear here when showcase integration is available.
        </div>
      </section>

      <section className="mt-4 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between"><div><h2 className="font-bold text-gray-900">Learning progress</h2><p className="mt-1 text-xs text-gray-500">Your enrolled courses and learning progress</p></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">Not connected yet</span></div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100"><div className="h-full w-0 rounded-full bg-[#7800B3]" /></div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gray-50 p-4">
          <div><p className="text-sm font-semibold text-gray-800">Your learning journey</p><p className="mt-1 text-xs text-gray-500">Progress tracking will be available after enrollment integration.</p></div>
          <Link to="/dashboard/career-map" className="rounded-lg bg-[#7800B3] px-4 py-2 text-sm font-semibold text-white hover:bg-[#610895]">Continue learning <ArrowUpRight size={14} className="ml-1 inline" /></Link>
        </div>
      </section>
    </div>
  );
}
