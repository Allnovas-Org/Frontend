import { useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Check,
  Download,
  ExternalLink,
  MapPin,
  Pencil,
  Share2,
} from "lucide-react";
import { Link } from "react-router-dom";
import coverImage from "../../../assets/about-hero.png";
import avatarImage from "../../../assets/commu.png";
import projectImage from "../../../assets/learningcourse.png";

const initialSkills = [
  ["HTML", "Expert"],
  ["CSS", "Expert"],
  ["JavaScript", "Advanced"],
  ["React", "Intermediate"],
  ["Tailwind CSS", "Advanced"],
  ["Figma", "Advanced"],
  ["UI Design", "Intermediate"],
  ["Git", "Intermediate"],
  ["GitHub", "Advanced"],
  ["Responsive Design", "Expert"],
  ["TypeScript", "Beginner"],
  ["REST APIs", "Intermediate"],
];

export function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [about, setAbout] = useState(
    "Aspiring frontend developer passionate about building accessible and user-friendly products. Currently learning React and modern frontend architecture with a focus on creating seamless user experiences.",
  );
  const [skills, setSkills] = useState(initialSkills);

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsEditing(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3500);
  }

  return (
    <div className="mx-auto max-w-5xl">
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
          <button type="button" onClick={() => navigator.clipboard?.writeText(window.location.href)} className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            <Share2 size={15} /> Share
          </button>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            <Download size={15} /> Download CV
          </button>
          <button type="button" onClick={() => setIsEditing((editing) => !editing)} className="inline-flex items-center gap-2 rounded-lg bg-gray-950 px-3 py-2 text-sm font-semibold text-white hover:bg-gray-800">
            <Pencil size={14} /> {isEditing ? "Cancel edit" : "Edit profile"}
          </button>
        </div>
      </header>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="relative h-40 sm:h-56">
          <img src={coverImage} alt="Mountain landscape cover" className="h-full w-full object-cover" />
          <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1 text-xs text-gray-600">Cover photo</span>
        </div>
        <div className="px-5 pb-5 sm:px-7">
          <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
            <img src={avatarImage} alt="Adeyemo Aduke" className="h-20 w-20 rounded-2xl border-4 border-white object-cover shadow-sm" />
            <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> In training
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-950">Eniola Adeyemo</h2>
              <p className="mt-1 text-sm text-gray-600">Frontend Developer · UI/UX Designer</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-gray-500"><MapPin size={13} /> Lagos, Nigeria</p>
              <p className="mt-2 text-xs text-gray-500">6 followers · 2 posts</p>
            </div>
            <div className="flex gap-2">
              <a href="https://github.com/" target="_blank" rel="noreferrer" aria-label="GitHub profile" className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:text-[#7800B3]"><ExternalLink size={17} /></a>
              <a href="https://linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn profile" className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:text-[#7800B3]"><ExternalLink size={17} /></a>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {["Open to internships", "Open to volunteer", "Remote · Hybrid"].map((item) => (
              <span key={item} className="rounded-full border border-violet-200 px-3 py-1 text-xs text-violet-800">{item}</span>
            ))}
          </div>
        </div>
      </section>

      <form onSubmit={saveProfile} className="mt-4 space-y-4">
        <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-900">About</h2>
            {isEditing && <span className="text-xs text-[#7800B3]">Editing</span>}
          </div>
          {isEditing ? (
            <textarea value={about} onChange={(event) => setAbout(event.target.value)} rows={4} className="mt-3 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm leading-6 text-gray-700 outline-none focus:border-[#7800B3]" />
          ) : (
            <>
              <p className="mt-3 text-sm leading-6 text-gray-600">{about}</p>
              <h3 className="mt-4 text-sm font-semibold text-gray-800">Career goal</h3>
              <p className="mt-1 text-sm text-gray-600">Seeking frontend development internship opportunities to apply my skills and grow alongside experienced engineers.</p>
              <h3 className="mt-4 text-sm font-semibold text-gray-800">Interests</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {["Web Development", "UI/UX Design", "Open Source", "Accessibility"].map((item) => (
                  <span key={item} className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-700">{item}</span>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><h2 className="font-bold text-gray-900">Skills & technologies</h2><p className="mt-1 text-xs text-gray-500">{skills.length} skills across frontend development and design</p></div>
            {!isEditing && <button type="button" onClick={() => setIsEditing(true)} aria-label="Edit skills" className="rounded-md p-2 text-gray-400 hover:bg-gray-50 hover:text-gray-800"><Pencil size={15} /></button>}
          </div>
          {isEditing ? (
            <div className="mt-4 space-y-2">
              {skills.map(([skill, level], index) => (
                <div key={`${skill}-${index}`} className="grid gap-2 sm:grid-cols-[1fr_160px_auto]">
                  <input aria-label={`Skill ${index + 1}`} value={skill} onChange={(event) => setSkills((current) => current.map((item, itemIndex) => itemIndex === index ? [event.target.value, item[1]] : item))} className="h-10 rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-[#7800B3]" />
                  <select aria-label={`Skill level ${index + 1}`} value={level} onChange={(event) => setSkills((current) => current.map((item, itemIndex) => itemIndex === index ? [item[0], event.target.value] : item))} className="h-10 rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-[#7800B3]">
                    {["Beginner", "Intermediate", "Advanced", "Expert"].map((option) => <option key={option}>{option}</option>)}
                  </select>
                  <button type="button" onClick={() => setSkills((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove ${skill}`} className="rounded-lg px-3 text-rose-600 hover:bg-rose-50">Remove</button>
                </div>
              ))}
              <button type="button" onClick={() => setSkills((current) => [...current, ["New skill", "Beginner"]])} className="w-full rounded-lg border border-dashed border-gray-300 py-2 text-sm font-medium text-gray-600 hover:border-violet-300 hover:text-[#7800B3]">+ Add skill</button>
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
          {isEditing && (
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => { setSkills(initialSkills); setIsEditing(false); }} className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
              <button type="submit" className="rounded-lg bg-[#7800B3] px-4 py-2 text-sm font-semibold text-white hover:bg-[#610895]">Save profile</button>
            </div>
          )}
        </section>
      </form>

      <section className="mt-4 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between"><div><h2 className="font-bold text-gray-900">Projects</h2><p className="mt-1 text-xs text-gray-500">A few things I’ve been building</p></div><Link to="/dashboard/community/showcase" className="text-sm font-semibold text-[#7800B3] hover:underline">View showcase</Link></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {["Task Management App", "Learning Dashboard"].map((project, index) => (
            <article key={project} className="overflow-hidden rounded-xl border border-gray-200">
              <img src={projectImage} alt="" className="h-40 w-full object-cover" />
              <div className="p-4">
                <h3 className="font-semibold text-gray-900">{project}</h3>
                <p className="mt-1 text-sm leading-5 text-gray-500">A responsive project built with modern frontend tools and an accessible design system.</p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex gap-1.5">{["React", "Tailwind CSS"].map((tag) => <span key={tag} className="rounded bg-gray-100 px-2 py-1 text-[10px] text-gray-600">{tag}</span>)}</div>
                  <a href={index === 0 ? "https://github.com/" : "https://github.com/"} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-[#7800B3]">View <ExternalLink size={13} /></a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-4 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between"><div><h2 className="font-bold text-gray-900">Learning progress</h2><p className="mt-1 text-xs text-gray-500">Frontend Development Track · 45% completed</p></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">12 day streak</span></div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100"><div className="h-full w-[45%] rounded-full bg-[#7800B3]" /></div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gray-50 p-4">
          <div><p className="text-sm font-semibold text-gray-800">Current module · React Hooks & State Management</p><p className="mt-1 text-xs text-gray-500">Lesson 3 of 8 · 8 weeks remaining</p></div>
          <Link to="/dashboard/career-map" className="rounded-lg bg-[#7800B3] px-4 py-2 text-sm font-semibold text-white hover:bg-[#610895]">Continue learning <ArrowUpRight size={14} className="ml-1 inline" /></Link>
        </div>
      </section>
    </div>
  );
}
