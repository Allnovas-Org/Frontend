import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import "./freelancer-review.css";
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
  const [profileTab, setProfileTab] = useState<"profile" | "verification">("profile");

  function openFreelancer(id: string, tab: "profile" | "verification") {
    setProfileTab(tab);
    setSelectedId(id);
  }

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
      <div className="nova-admin-review-banner">
        <div>
          <p className="nova-admin-review-eyebrow">TRUST & SAFETY</p>
          <h2>Freelancer identity verification</h2>
          <p>Review submitted identity documents and approve eligible freelancers directly from the directory below.</p>
        </div>
        <span>Administrator review</span>
      </div>
      <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="text-base font-medium">Active Talent Pool</h2><p className="mt-2 text-gray-500">Monitor and manage all freelancers currently on the platform</p></div>
        <div className="flex flex-wrap gap-2">
          <label className="sr-only" htmlFor="freelancer-search">Search freelancers</label><input id="freelancer-search" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Search talent" className="rounded-md border border-gray-200 bg-white px-3 py-2" />
          <AllnovaPremiumSelect aria-label="Filter freelancer status" value={statusFilter}
      onChange={event => { setStatusFilter(event.target.value); setPage(1); }}
      className="rounded-md border border-gray-200 bg-white px-3 py-2">
      {["All", "Active", "Inactive"].map(status => <option key={status}>{status}</option>)}
    </AllnovaPremiumSelect>
    <label className="sr-only" htmlFor="freelancer-category">Filter by skill category</label><AllnovaPremiumSelect id="freelancer-category" disabled title="Skill category not supplied by the API" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} className="rounded-md border border-gray-200 bg-white px-3 py-2">{categories.map((item) => <option key={item}>{item}</option>)}</AllnovaPremiumSelect>
        </div>
      </div>
      <div className="mt-5 overflow-x-auto border border-gray-200 bg-white">
        <table className="w-full min-w-[760px] text-left">
          <thead className="bg-[#faf6fc]"><tr>{["Freelancer", "Skill", "Projects", "Earning", "Account status", "Actions"].map((heading) => <th key={heading} scope="col" className="px-4 py-4 font-medium">{heading}</th>)}</tr></thead>
          <tbody>{rows.map((person) => <tr key={person.id} className="border-t border-gray-200">
            <td className="px-4 py-3"><span className="flex items-center gap-2"><Avatar name={person.name} /><span>{person.name}<span className="block text-xs text-gray-500">{person.email}</span></span></span></td>
            <td className="px-4 py-3 text-gray-600">{person.skill}</td><td className="px-4 py-3 text-gray-600">{person.projects === null ? "—" : `${person.projects} Completed`}</td><td className="px-4 py-3 text-gray-600">{person.earning === null ? "—" : `$${person.earning}`}</td><td className="px-4 py-3"><Status value={person.status} /></td>
            <td className="px-4 py-3">
              <div className="nova-admin-review-actions">
                <button type="button"
                  onClick={() => openFreelancer(person.id, "profile")}
                  className="nova-admin-profile-button">
                  View profile
                </button>
                <button type="button"
                  onClick={() => openFreelancer(person.id, "verification")}
                  className="nova-admin-review-button">
                  Review identity
                </button>
              </div>
            </td>
          </tr>)}</tbody>
        </table>
        {!live.loading && !live.error && visible.length === 0 && <p className="p-6 text-center text-gray-500">No freelancers match these filters.</p>}
      </div>
      <PreviewPagination page={currentPage} total={visible.length} size={pageSize} onChange={setPage} />
      {selected && <PreviewDialog title={`Freelancer: ${selected.name}`} onClose={() => setSelectedId(null)}>
        <div className="nova-admin-freelancer-review">
          <div className="nova-admin-person-heading">
            <Avatar name={selected.name} />
            <div className="min-w-0 flex-1">
              <h2>{selected.name}</h2>
              <p className="break-all">{selected.email}</p>
            </div>
            <Status value={selected.status} />
          </div>

          <div className="nova-admin-person-tabs" role="group" aria-label="Freelancer details">
            <button type="button"
              aria-pressed={profileTab === "profile"}
              onClick={() => setProfileTab("profile")}>
              Professional profile
            </button>
            <button type="button"
              aria-pressed={profileTab === "verification"}
              onClick={() => setProfileTab("verification")}>
              Identity verification
            </button>
          </div>

          {profileTab === "verification" ? (
            <FreelancerVerificationDetails
              key={`verification-${selected.id}`}
              userId={selected.id}
            />
          ) : (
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
          )}
        </div>
      </PreviewDialog>}
    </section>
  );
}
