import FreelancerVerificationDetails from "../components/FreelancerVerificationDetails";
import PersonRecordDetails from "../components/PersonRecordDetails";
import PreviewPagination from "../components/PreviewPagination";
import { useState } from "react";
import { Link } from "react-router-dom";
import { BriefcaseBusiness, GraduationCap, Plus, TrendingUp, Users } from "lucide-react";
import { useLiveFreelancers } from "../data/liveDirectories";
import { LiveNotice } from "../components/LiveNotice";
import { Avatar, Status } from "../components/PeoplePreview";
import { PreviewDialog } from "../components/PreviewDialog";

const categories = ["All", "Design", "Development", "Content Writing", "Social Media Manager", "QA / Testing", "Other"];

export default function Freelancers() {
  const live = useLiveFreelancers();
  const freelancers = live.data ?? [];
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = freelancers.find((person) => person.id === selectedId);
  const visible = freelancers.filter((person) => (category === "All" || person.category === category) && (statusFilter === "All" || person.status === statusFilter) && `${person.name} ${person.email} ${person.skill}`.toLowerCase().includes(query.trim().toLowerCase()));

  const pageSize = 5;
  const currentPage = Math.min(page, Math.max(1, Math.ceil(visible.length / pageSize)));
  const rows = visible.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <section className="text-sm text-[#160b21]">
      <LiveNotice {...live} note="Account directory; project and earnings metrics are not yet available." />
      <div className="mb-10 flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="text-xl font-semibold">Freelancers</h1><p className="mt-2 text-gray-500">Manage freelancers, projects, and talent activities.</p></div>
        <div className="flex flex-wrap gap-2"><Link to="/admin/freelancers/add" className="inline-flex items-center gap-2 rounded bg-[#650db2] px-4 py-2.5 text-white"><Plus size={18} /> Add freelancer</Link><Link to="/admin/post-project" className="inline-flex items-center gap-2 rounded border border-purple-300 bg-white px-4 py-2.5"><Plus size={18} /> Post project</Link></div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {[
          { title: "Active freelancer", value: live.data ? freelancers.filter((person) => person.status === "Active").length : "—", Icon: Users, color: "bg-purple-50 text-purple-700" },
          { title: "Ongoing projects", value: "—", Icon: GraduationCap, color: "bg-pink-50 text-pink-600" },
          { title: "Freelancer earning", value: "—", Icon: BriefcaseBusiness, color: "bg-green-50 text-green-700" },
        ].map(({ title, value, Icon, color }) => <div key={title} className="rounded-xl bg-white p-5 shadow-sm"><div className="flex justify-between gap-3"><div><p className="text-gray-500">{title}</p><p className="mt-4 text-2xl font-semibold text-gray-800">{value}</p></div><span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${color}`}><Icon size={25} /></span></div><p className="mt-5 flex items-center gap-1 text-gray-500"><TrendingUp size={18} className="text-teal-500" />Trend data unavailable</p></div>)}
      </div>
      <div className="mt-5 rounded-lg bg-[#172234] p-6 text-white">
        <p><span className="text-yellow-400">★</span> Top Hiring Partner</p>
        <h2 className="mt-2 text-2xl font-bold">Not available</h2>
        <p className="mt-2 max-w-md text-gray-300">Hiring partner rankings are not provided by the current API.</p>
        <p className="mt-5 text-gray-200">— hires this month &nbsp; · &nbsp; — roles this month</p>
      </div>
      <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="text-base font-medium">Active Talent Pool</h2><p className="mt-2 text-gray-500">Monitor and manage all freelancers currently on the platform</p></div>
        <div className="flex flex-wrap gap-2">
          <label className="sr-only" htmlFor="freelancer-search">Search freelancers</label><input id="freelancer-search" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Search talent" className="rounded-md border border-gray-200 bg-white px-3 py-2" />
          <select aria-label="Filter freelancer status" value={statusFilter}
      onChange={event => { setStatusFilter(event.target.value); setPage(1); }}
      className="rounded-md border border-gray-200 bg-white px-3 py-2">
      {["All", "Active", "Inactive"].map(status => <option key={status}>{status}</option>)}
    </select>
    <label className="sr-only" htmlFor="freelancer-category">Filter by skill category</label><select id="freelancer-category" disabled title="Skill category not supplied by the API" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} className="rounded-md border border-gray-200 bg-white px-3 py-2">{categories.map((item) => <option key={item}>{item}</option>)}</select>
        </div>
      </div>
      <div className="mt-5 overflow-x-auto border border-gray-200 bg-white">
        <table className="w-full min-w-[760px] text-left">
          <thead className="bg-[#faf6fc]"><tr>{["Freelancer", "Skill", "Projects", "Earning", "Status", "Action"].map((heading) => <th key={heading} scope="col" className="px-4 py-4 font-medium">{heading}</th>)}</tr></thead>
          <tbody>{rows.map((person) => <tr key={person.id} className="border-t border-gray-200">
            <td className="px-4 py-3"><span className="flex items-center gap-2"><Avatar name={person.name} /><span>{person.name}<span className="block text-xs text-gray-500">{person.email}</span></span></span></td>
            <td className="px-4 py-3 text-gray-600">{person.skill}</td><td className="px-4 py-3 text-gray-600">{person.projects === null ? "—" : `${person.projects} Completed`}</td><td className="px-4 py-3 text-gray-600">{person.earning === null ? "—" : `$${person.earning}`}</td><td className="px-4 py-3"><Status value={person.status} /></td>
            <td className="px-4 py-3"><button type="button" onClick={() => setSelectedId(person.id)} aria-label={`View ${person.name}`} className="text-purple-700 hover:underline">View</button></td>
          </tr>)}</tbody>
        </table>
        {!live.loading && !live.error && visible.length === 0 && <p className="p-6 text-center text-gray-500">No freelancers match these filters.</p>}
      </div>
      <PreviewPagination page={currentPage} total={visible.length} size={pageSize} onChange={setPage} />
      {selected && <PreviewDialog title={`Freelancer: ${selected.name}`} onClose={() => setSelectedId(null)}>
        <dl className="grid grid-cols-2 gap-4"><div><dt className="text-gray-500">Email</dt><dd className="break-all">{selected.email}</dd></div><div><dt className="text-gray-500">Status</dt><dd><Status value={selected.status} /></dd></div><div><dt className="text-gray-500">Skill</dt><dd>{selected.skill}</dd></div><div><dt className="text-gray-500">Projects</dt><dd>{selected.projects === null ? "—" : `${selected.projects} completed`}</dd></div>{selected.location && <div><dt className="text-gray-500">Location</dt><dd>{selected.location}</dd></div>}{selected.availability && <div><dt className="text-gray-500">Availability</dt><dd>{selected.availability}</dd></div>}{selected.hourlyRate !== undefined && <div><dt className="text-gray-500">Hourly rate</dt><dd>${selected.hourlyRate}</dd></div>}{selected.skills?.length ? <div><dt className="text-gray-500">Skills</dt><dd>{selected.skills.join(", ")}</dd></div> : null}{selected.bio && <div className="col-span-2"><dt className="text-gray-500">Bio</dt><dd>{selected.bio}</dd></div>}</dl>

        <PersonRecordDetails
          key={selected.id}
          userId={selected.id}
          endpoint="/api/v1/admin/people/freelancers/"
          tabs={[
            { key: "education", label: "Education" },
            { key: "portfolio", label: "Portfolio" },
            { key: "services", label: "Services" },
            { key: "contracts", label: "Contracts" },
            { key: "reviews", label: "Reviews" },
          ]}
        />

        <FreelancerVerificationDetails
          key={`verification-${selected.id}`}
          userId={selected.id}
        />
      </PreviewDialog>}
    </section>
  );
}
