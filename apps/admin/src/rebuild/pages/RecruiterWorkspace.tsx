import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Users, BriefcaseBusiness, Briefcase, Plus,
  TrendingUp, Star, Clock, MapPin, Search
} from "lucide-react";
import { PreviewDialog } from "../components/PreviewDialog";
import PreviewPagination from "../components/PreviewPagination";
import { Avatar, PreviewNotice } from "../components/PeoplePreview";
import {
  companies, vacancies,
  type Company, type Vacancy
} from "../mocks/recruiters";

type Mode = "overview" | "companies" | "vacancies" | "available";

const button = "rounded-md bg-[#710DB1] px-4 py-2.5 text-white";
const outline = "rounded-md border border-purple-300 bg-white px-4 py-2.5";
const input = "rounded-md border border-gray-200 bg-white px-3 py-2 text-sm";

function Badge({ value }: {value: string}) {
  const color =
    value === "Verified" ? "bg-green-50 text-green-700" :
    value === "Pending" ? "bg-amber-50 text-amber-600" :
    value === "Hiring" ? "bg-emerald-50 text-emerald-600" :
    value === "Active" ? "bg-purple-50 text-purple-700" :
    "bg-gray-100 text-gray-500";

  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs ${color}`}>
    • {value}
  </span>;
}

function Summary() {
  const metrics = [
    {label:"Recruiters",value:companies.length,Icon:Users,color:"bg-violet-50 text-violet-600"},
    {label:"Active Company",value:companies.filter(c=>["Active","Verified"].includes(c.status)).length,Icon:BriefcaseBusiness,color:"bg-cyan-50 text-cyan-600"},
    {label:"Open Opportunities",value:vacancies.filter(j=>j.status==="Hiring").length,Icon:Briefcase,color:"bg-green-50 text-green-700"},
  ];
  return <div className="grid gap-4 md:grid-cols-3">
    {metrics.map(({label,value,Icon,color})=>
      <article key={label} className="rounded-xl bg-white p-5 shadow-sm">
        <div className="flex justify-between gap-3">
          <div>
            <p className="text-gray-500">{label}</p>
            <p className="mt-4 text-2xl font-semibold">{value.toLocaleString()}</p>
          </div>
          <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${color}`}>
            <Icon size={24}/>
          </div>
        </div>
        <p className="mt-5 flex items-center gap-2 text-xs text-gray-500">
          <TrendingUp size={17} className="text-teal-500"/>
          Preview statistics
        </p>
      </article>
    )}
  </div>;
}

function Partner() {
  return <div className="relative overflow-hidden rounded-lg bg-[#172234] p-6 text-white">
    <svg aria-hidden="true" viewBox="0 0 1000 200"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full">
      <path d="M0 100 Q220 20 500 105 T1000 100 V200 H0Z"
        fill="#ffffff" opacity=".10"/>
    </svg>
    <div className="relative">
      <p className="flex items-center gap-2 text-sm">
        <Star size={16} fill="#facc15" className="text-yellow-400"/>
        Top Hiring Partner
      </p>
      <h2 className="mt-3 text-3xl font-semibold">Northstar</h2>
      <p className="mt-2 max-w-md text-gray-300">
        Actively hiring frontend and backend talents through the Allnova ecosystem.
      </p>
      <div className="mt-6 flex flex-wrap gap-5 text-sm text-gray-200">
        <span className="flex items-center gap-2"><Users size={16}/>10 hires this month</span>
        <span className="flex items-center gap-2"><Clock size={16}/>18 opportunities this month</span>
      </div>
    </div>
  </div>;
}

function CompanyTable({
  rows,onSelect
}:{rows:Company[];onSelect:(company:Company)=>void}) {
  return <div className="overflow-x-auto">
    <table className="w-full min-w-[760px] text-left text-sm">
      <thead className="bg-[#faf6fc]">
        <tr>{["Company","Recruiters","Opportunities","Performance","Status","Action"].map(label=>
          <th key={label} scope="col" className="px-4 py-4 font-medium">{label}</th>
        )}</tr>
      </thead>
      <tbody>
        {rows.map(c=><tr key={c.id} className="border-t border-gray-100">
          <td className="px-4 py-4">
            <div className="flex items-center gap-2">
              <Avatar name={c.name}/>
              <div>{c.name}<p className="mt-1 text-xs text-gray-500">{c.hires} hires</p></div>
            </div>
          </td>
          <td className="px-4 py-4">
            {c.recruiter}<p className="mt-1 text-xs text-gray-500">{c.email}</p>
          </td>
          <td className="px-4 py-4">
            {c.roles} Roles<p className="mt-1 text-xs text-gray-500">{c.skills.slice(0,2).join(", ")}</p>
          </td>
          <td className="px-4 py-4">
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-20 rounded-full bg-gray-200">
                <div style={{width:`${c.performance}%`}}
                  className={`h-full rounded-full ${c.performance>=80?"bg-green-600":"bg-amber-400"}`}/>
              </div>
              <span className="text-xs">{c.performance}%</span>
            </div>
          </td>
          <td className="px-4 py-4"><Badge value={c.status}/></td>
          <td className="px-4 py-4">
            <button type="button" onClick={()=>onSelect(c)}
              className="text-purple-700 hover:underline">View</button>
          </td>
        </tr>)}
      </tbody>
    </table>
    {!rows.length && <p className="p-10 text-center text-gray-500">No companies match your filters.</p>}
  </div>;
}

function CompanyCards({
  rows,onSelect
}:{rows:Company[];onSelect:(company:Company)=>void}) {
  return <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
    {rows.map(c=><button key={c.id} type="button" onClick={()=>onSelect(c)}
      className="rounded-lg border border-gray-200 bg-white p-5 text-left transition hover:border-purple-400 focus-visible:outline-2 focus-visible:outline-purple-700">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Avatar name={c.name}/>
          <div><p className="font-medium">{c.name}</p><p className="text-xs text-gray-500">{c.recruiter}</p></div>
        </div>
        <Badge value={c.status}/>
      </div>
      <div className="my-4 flex gap-2">
        {[[ "Hires", c.hires ],[ "Roles", c.roles ]].map(([label,value])=>
          <div key={label} className="rounded border border-gray-200 px-3 py-2">
            <p className="text-xs text-gray-500">{label}</p>
            <p className="font-semibold">{value}</p>
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {c.skills.map(skill=><span key={skill}
          className="rounded border border-gray-200 px-2 py-1 text-[10px] text-gray-600">{skill}</span>)}
      </div>
    </button>)}
    {!rows.length && <p className="col-span-full p-10 text-center text-gray-500">No matching companies.</p>}
  </div>;
}

function JobList({
  rows,onSelect
}:{rows:Vacancy[];onSelect:(job:Vacancy)=>void}) {
  return <div className="divide-y divide-gray-200">
    {rows.map(job=><button key={job.id} type="button" onClick={()=>onSelect(job)}
      className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-5 text-left hover:bg-gray-50">
      <div className="flex items-center gap-3">
        <Avatar name={job.company}/>
        <div>
          <p className="font-medium">{job.title}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500">
            <span>{job.company}</span>
            <span className="flex items-center gap-1"><MapPin size={12}/>{job.location}</span>
            <span className="flex items-center gap-1"><Clock size={12}/>{job.type}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-5">
        <span className="text-xs font-medium">{job.salary}</span>
        <Badge value={job.status}/>
      </div>
    </button>)}
    {!rows.length && <p className="p-10 text-center text-gray-500">No vacancies match your filters.</p>}
  </div>;
}

export default function RecruiterWorkspace({mode}:{mode:Mode}) {
  const [query,setQuery]=useState("");
  const [status,setStatus]=useState("All");
  const [role,setRole]=useState("All");
  const [page,setPage]=useState(1);
  const [selectedCompany,setSelectedCompany]=useState<Company|null>(null);
  const [selectedJob,setSelectedJob]=useState<Vacancy|null>(null);

  const q=query.toLowerCase().trim();

  const companyRows=companies.filter(c=>
    (status==="All"||status===c.status)&&
    `${c.name} ${c.recruiter} ${c.skills.join(" ")}`.toLowerCase().includes(q)
  );

  const jobRows=vacancies.filter(j=>
    (role==="All"||role===j.type)&&
    (status==="All"||status===j.status)&&
    `${j.title} ${j.company} ${j.location}`.toLowerCase().includes(q)
  );

  const total=mode==="vacancies"?jobRows.length:companyRows.length;
  const pageSize=6;
  const current=Math.min(page,Math.max(1,Math.ceil(total/pageSize)));
  const paginatedCompanies=companyRows.slice((current-1)*pageSize,current*pageSize);
  const paginatedJobs=jobRows.slice((current-1)*pageSize,current*pageSize);

  const heading={
    overview:"Recruiters / Clients",
    companies:"Recruiters & Companies",
    vacancies:"Job & Vacancy",
    available:"Available Job"
  }[mode];

  return <section className="space-y-5 text-sm text-[#160b21]">
    <PreviewNotice/>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-xl font-semibold">{heading}</h1>
      <div className="flex flex-wrap gap-2">
        <Link to="/admin/freelancers/add" className={`${button} flex items-center gap-2`}><Plus size={16}/>Add freelancer</Link>
        <Link to="/admin/post-project" className={`${outline} flex items-center gap-2`}><Plus size={16}/>Post project</Link>
      </div>
    </div>

    <Summary/>
    <Partner/>

    {mode==="overview" ? <>
      <div className="flex flex-wrap items-center gap-2">
        <Link to="/admin/job-vacancy" className={button}>View opportunities</Link>
        <Link to="/admin/recruiters-companies" className={outline}>Company details</Link>
        <select aria-label="Filter companies by status" value={status}
          onChange={e=>setStatus(e.target.value)} className={`${input} ml-auto`}>
          {["All","Verified","Pending","Active","Inactive"].map(s=><option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="flex items-center justify-between p-4">
          <div><h2 className="font-semibold">Recruiters &amp; companies</h2>
            <p className="mt-1 text-xs text-gray-500">Manage platform hiring partners</p></div>
          <Link to="/admin/recruiters-companies" className="text-purple-700">View all</Link>
        </div>
        <CompanyTable rows={companyRows.slice(0,6)} onSelect={setSelectedCompany}/>
      </div>

      <div className="rounded-lg bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 p-4">
          <h2 className="text-base font-semibold">Job &amp; Vacancy</h2>
          <Link to="/admin/job-vacancy" className="text-purple-700">View all</Link>
        </div>
        <JobList rows={vacancies.slice(0,4)} onSelect={setSelectedJob}/>
      </div>

      <div className="flex items-center justify-between pt-3">
        <h2 className="text-base font-semibold">Available job</h2>
        <Link to="/admin/available-job" className="text-purple-700">View all</Link>
      </div>
      <CompanyCards rows={companies.slice(0,6)} onSelect={setSelectedCompany}/>
    </> : <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/admin/recruiters-clients" className="text-purple-700 hover:underline">← Recruiters / Clients</Link>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-3 text-gray-400"/>
            <input aria-label="Search directory" value={query}
              placeholder="Search..."
              onChange={e=>{setQuery(e.target.value);setPage(1)}}
              className={`${input} pl-9`}/>
          </div>
          {mode==="vacancies"&&<select aria-label="Filter job role" value={role}
            onChange={e=>{setRole(e.target.value);setPage(1)}} className={input}>
            {["All","Full-time","Part-time","Contract","Internship"].map(v=><option key={v}>{v}</option>)}
          </select>}
          <select aria-label="Filter status" value={status}
            onChange={e=>{setStatus(e.target.value);setPage(1)}} className={input}>
            {(mode==="vacancies"?["All","Hiring","Closed"]:["All","Verified","Pending","Active","Inactive"]).map(v=><option key={v}>{v}</option>)}
          </select>
        </div>
      </div>

      <div className={mode==="available"?"space-y-4":"overflow-hidden rounded-lg border border-gray-200 bg-white"}>
        {mode==="companies"&&<CompanyTable rows={paginatedCompanies} onSelect={setSelectedCompany}/>}
        {mode==="vacancies"&&<JobList rows={paginatedJobs} onSelect={setSelectedJob}/>}
        {mode==="available"&&<CompanyCards rows={paginatedCompanies} onSelect={setSelectedCompany}/>}
        <PreviewPagination page={current} total={total} size={pageSize} onChange={setPage}/>
      </div>
    </>}

    {selectedCompany&&<PreviewDialog title="Company details" onClose={()=>setSelectedCompany(null)}>
      <div className="mb-5 flex items-center gap-3">
        <Avatar name={selectedCompany.name}/>
        <div><h3 className="font-semibold">{selectedCompany.name}</h3><Badge value={selectedCompany.status}/></div>
      </div>
      <dl className="grid grid-cols-2 gap-4">
        {[
          ["Recruiter",selectedCompany.recruiter],
          ["Email",selectedCompany.email],
          ["Hires",selectedCompany.hires],
          ["Open roles",selectedCompany.roles],
          ["Performance",`${selectedCompany.performance}%`],
          ["Skills",selectedCompany.skills.join(", ")]
        ].map(([label,value])=><div key={label}><dt className="text-xs text-gray-500">{label}</dt><dd className="mt-1 break-words">{value}</dd></div>)}
      </dl>
      <button type="button" onClick={()=>setSelectedCompany(null)} className={`${button} mt-6 w-full`}>Close</button>
    </PreviewDialog>}

    {selectedJob&&<PreviewDialog title="Job details" onClose={()=>setSelectedJob(null)}>
      <h3 className="text-lg font-semibold">{selectedJob.title}</h3>
      <p className="mt-2 text-gray-500">{selectedJob.company}</p>
      <dl className="my-5 grid grid-cols-2 gap-4">
        {[
          ["Location",selectedJob.location],
          ["Employment",selectedJob.type],
          ["Salary",selectedJob.salary],
          ["Status",selectedJob.status]
        ].map(([label,value])=><div key={label}><dt className="text-xs text-gray-500">{label}</dt><dd className="mt-1">{value}</dd></div>)}
      </dl>
      <button type="button" onClick={()=>setSelectedJob(null)} className={`${button} w-full`}>Close</button>
    </PreviewDialog>}
  </section>;
}
