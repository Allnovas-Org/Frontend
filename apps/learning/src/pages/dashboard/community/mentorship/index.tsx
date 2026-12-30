import AllnovaPremiumSelect from "../../../../../../../shared/ui/PremiumSelect";
import { useMemo, useState, type FormEvent } from "react";
import { CalendarDays, Check, Clock3, Search, Star } from "lucide-react";
import { Compass } from "@phosphor-icons/react";
import { CommunityPageHeader } from "../../../../components/dashboard/community/page-header/CommunityPageHeader";

const mentors = [
  { name: "David Okoro", role: "Senior Frontend Engineer", area: "Frontend", company: "Paystack", rating: "4.9", sessions: 84, availability: "Available this week", initials: "DO", skills: ["React", "TypeScript", "Career growth"] },
  { name: "Amara Nwosu", role: "Product Designer", area: "Product design", company: "Flutterwave", rating: "5.0", sessions: 62, availability: "Available this week", initials: "AN", skills: ["Figma", "UX research", "Portfolio review"] },
  { name: "Tunde Akinola", role: "Data Scientist", area: "Data & AI", company: "Andela", rating: "4.8", sessions: 51, availability: "Next week", initials: "TA", skills: ["Python", "Machine learning", "Projects"] },
  { name: "Nneka Eze", role: "Full-stack Developer", area: "Frontend", company: "Interswitch", rating: "4.9", sessions: 73, availability: "Available this week", initials: "NE", skills: ["React", "Node.js", "Interview prep"] },
];

const mentorAreas = ["All mentors", "Frontend", "Product design", "Data & AI"];

export function CommunityMentorshipPage() {
  const [activeArea, setActiveArea] = useState("All mentors");
  const [query, setQuery] = useState("");
  const [selectedMentor, setSelectedMentor] = useState<(typeof mentors)[number] | null>(null);
  const [requestNotice, setRequestNotice] = useState("");

  const filteredMentors = useMemo(() => mentors.filter((mentor) => {
    const matchesArea = activeArea === "All mentors" || mentor.area === activeArea;
    const matchesQuery = `${mentor.name} ${mentor.role} ${mentor.skills.join(" ")}`.toLowerCase().includes(query.toLowerCase().trim());
    return matchesArea && matchesQuery;
  }), [activeArea, query]);

  function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRequestNotice(`Mentorship request prepared for ${selectedMentor?.name}. Scheduling will be available when mentorship is connected.`);
    setSelectedMentor(null);
  }

  return (
    <div className="space-y-5">
      {requestNotice && <p role="status" className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"><Check size={16} />{requestNotice}</p>}
      <CommunityPageHeader icon={Compass} title="Mentorship" subtitle="Learn from experienced professionals who want to help you grow." />
      <div className="rounded-2xl bg-gradient-to-br from-[#210634] via-[#47106b] to-[#7800B3] p-6 text-white sm:p-8">
        <p className="text-sm font-semibold text-violet-200">Grow with guidance</p>
        <h2 className="mt-2 max-w-xl text-2xl font-bold sm:text-3xl">The next step in your career is easier with a mentor.</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/80">Connect with practitioners for focused feedback on your portfolio, projects, and career goals.</p>
      </div>
      <div className="flex flex-col gap-3">
        <label className="relative block max-w-lg">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search mentors" placeholder="Search by name, role, or skill" className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-[#7800B3]" />
        </label>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {mentorAreas.map((area) => <button key={area} type="button" onClick={() => setActiveArea(area)} className={`flex-shrink-0 rounded-full border px-4 py-2 text-sm ${activeArea === area ? "border-[#7800B3] bg-[#7800B3] text-white" : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"}`}>{area}</button>)}
        </div>
      </div>
      {filteredMentors.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredMentors.map((mentor, index) => (
            <article key={mentor.name} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <span className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold ${index % 2 ? "bg-rose-100 text-rose-800" : "bg-violet-100 text-violet-800"}`}>{mentor.initials}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold text-gray-900">{mentor.name}</h3><span className={`rounded-full px-2.5 py-1 text-[11px] ${mentor.availability === "Available this week" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{mentor.availability}</span></div>
                  <p className="mt-1 text-sm text-gray-600">{mentor.role}</p>
                  <p className="mt-0.5 text-xs text-gray-500">{mentor.company}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">{mentor.skills.map((skill) => <span key={skill} className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-600">{skill}</span>)}</div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                <span className="flex items-center gap-1 text-sm text-gray-600"><Star size={15} fill="currentColor" className="text-amber-500" />{mentor.rating}<span className="text-xs text-gray-400">· {mentor.sessions} sessions</span></span>
                <button type="button" onClick={() => setSelectedMentor(mentor)} className="rounded-lg bg-[#7800B3] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#610895]">Request mentorship</button>
              </div>
            </article>
          ))}
        </div>
      ) : <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">No mentors found. Try a different name or skill.</div>}

      <p className="text-xs leading-5 text-gray-500">Mentor profiles are preview content. Booking, availability, and messaging require the mentorship service.</p>

      {selectedMentor && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-950/45 p-4"><section role="dialog" aria-modal="true" aria-labelledby="mentor-request-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-[#7800B3]">Mentorship request</p><h2 id="mentor-request-title" className="mt-1 text-xl font-bold text-gray-900">Meet {selectedMentor.name}</h2><p className="mt-1 text-sm text-gray-500">{selectedMentor.role}</p></div><button type="button" onClick={() => setSelectedMentor(null)} aria-label="Close dialog" className="rounded-md p-1 text-gray-500 hover:bg-gray-100">×</button></div><form onSubmit={submitRequest} className="mt-5 space-y-4"><label className="block text-sm font-medium text-gray-700">What would you like help with?<textarea required rows={4} placeholder="Share a little about your goal or question..." className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[#7800B3]" /></label><label className="block text-sm font-medium text-gray-700">Preferred time<AllnovaPremiumSelect required defaultValue="" className="mt-1.5 h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-[#7800B3]"><option value="" disabled>Select a time</option><option>This week</option><option>Next week</option><option>Flexible</option></AllnovaPremiumSelect></label><p className="flex items-start gap-2 text-xs text-gray-500"><CalendarDays size={14} className="mt-0.5" /><Clock3 size={14} className="mt-0.5" /> Scheduling will be confirmed after the mentorship service is connected.</p><button type="submit" className="w-full rounded-lg bg-[#7800B3] py-3 text-sm font-semibold text-white hover:bg-[#610895]">Send request</button></form></section></div>}
    </div>
  );
}
