import { useEffect, useRef, useState } from "react";
import {
  Users, ClipboardList, ChartNoAxesColumn,
  Star, Search, X, ArrowRight, Check,
  Clock, MapPin, Building2
} from "lucide-react";

import { Avatar } from "../components/PeoplePreview";
import PreviewPagination from "../components/PreviewPagination";
import {
  type Application,
  type ApplicationStage
} from "../mocks/applications";

const purple = "bg-[#710DB1] text-white";
const stages: ApplicationStage[] = ["Applied","Review","Interview","Offer"];

const field =
  "rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-600";

function Badge({value}:{value:ApplicationStage}) {
  const colors: Record<ApplicationStage,string> = {
    Applied:"bg-cyan-50 text-cyan-600",
    Review:"bg-amber-50 text-amber-600",
    Interview:"bg-purple-50 text-purple-700",
    Offer:"bg-green-50 text-green-700",
    Rejected:"bg-red-50 text-red-600",
  };

  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs ${colors[value]}`}>
    • {value}
  </span>;
}

function formatDate(date:string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US",{
    month:"short",day:"numeric",year:"numeric"
  });
}

function SectionTitle({children}:{children:React.ReactNode}) {
  return <h3 className="mb-3 text-[11px] font-medium uppercase tracking-wider text-gray-500">
    {children}
  </h3>;
}

function Details({
  application,onClose,onUpdate
}:{
  application:Application;
  onClose:()=>void;
  onUpdate:(patch:Partial<Application>)=>void;
}) {
  const drawer=useRef<HTMLDialogElement>(null);
  const [note,setNote]=useState("");
  const [confirm,setConfirm]=useState<ApplicationStage|null>(null);

  useEffect(()=>{
    const dialog=drawer.current;
    dialog?.showModal();
    return ()=>{if(dialog?.open)dialog.close()};
  },[]);

  const stageIndex=stages.indexOf(application.status);

  const nextStage=stageIndex>=0 && stageIndex<stages.length-1
    ? stages[stageIndex+1] : null;

  const nextLabels:Partial<Record<ApplicationStage,string>>={
    Review:"Move to review",
    Interview:"Move to interview",
    Offer:"Make offer",
  };

  const terminal=application.status==="Rejected"||application.status==="Offer";

  function addNote(){
    const text=note.trim();
    if(!text)return;
    onUpdate({notes:[...application.notes,text]});
    setNote("");
  }

  return <dialog ref={drawer}
    aria-labelledby="application-drawer-title"
    onCancel={event=>{
      event.preventDefault();
      if(confirm)setConfirm(null);
      else onClose();
    }}
    className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[540px] bg-white p-0 text-[#160b21] shadow-2xl backdrop:bg-black/30">

    <div className="flex h-full flex-col">

      <header className="flex items-start justify-between border-b border-gray-100 p-6">
        <div>
          <h2 id="application-drawer-title" className="font-semibold">
            {application.name}
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            {application.role} · {application.company}
          </p>
        </div>
        <button type="button" onClick={onClose}
          aria-label="Close application"
          className="rounded p-1 text-gray-400 hover:bg-gray-100">
          <X size={20}/>
        </button>
      </header>

      <div className="flex-1 space-y-6 overflow-y-auto p-6">

        {application.assigned ?
          <div className="flex items-center justify-between gap-3 rounded-lg border border-green-300 bg-green-50 p-4">
            <div className="flex items-center gap-3">
              <Avatar name={application.assigned}/>
              <div>
                <p className="text-xs font-medium text-green-800">
                  Claimed by {application.assigned}
                </p>
                <p className="mt-1 text-xs text-green-700">
                  This admin is responsible for reviewing this application.
                </p>
              </div>
            </div>
            <button type="button"
              disabled={application.assigned!=="Preview Admin"||terminal}
              onClick={()=>onUpdate({assigned:null})}
              className="rounded-full bg-green-700 px-3 py-1 text-xs text-white disabled:cursor-default">
              {application.assigned==="Preview Admin"&&!terminal?"Release":"✓ Claimed"}
            </button>
          </div>
          :
          <div className="flex items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
            <div>
              <p className="font-medium text-amber-700">Unclaimed application</p>
              <p className="mt-1 text-xs text-amber-700">
                No preview administrator is assigned.
              </p>
            </div>
            {!terminal&&<button type="button"
              onClick={()=>onUpdate({assigned:"Preview Admin"})}
              className={`${purple} rounded px-3 py-2 text-xs`}>
              Claim
            </button>}
          </div>
        }

        <div>
          <p className="mb-4 text-xs text-gray-500">Application stage</p>

          {application.status==="Rejected" ?
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              This application has been rejected in the preview.
            </div>
            :
            <div className="flex items-start">
              {stages.map((stage,index)=>
                <div key={stage} className="relative flex flex-1 flex-col items-center gap-2">
                  {index>0&&<div className={`absolute right-1/2 top-3.5 h-0.5 w-full ${
                    index<=stageIndex?"bg-purple-700":"bg-gray-200"
                  }`}/>}
                  <span className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs ${
                    index<stageIndex?"border-purple-700 bg-purple-700 text-white":
                    index===stageIndex?"border-purple-700 bg-white text-purple-700":
                    "border-gray-200 bg-white text-gray-300"
                  }`}>
                    {index<stageIndex?<Check size={14}/>:index+1}
                  </span>
                  <span className={`text-xs ${
                    index===stageIndex?"font-medium text-purple-700":"text-gray-500"
                  }`}>{stage}</span>
                </div>
              )}
            </div>
          }
        </div>

        <section>
          <SectionTitle>Applicant profile</SectionTitle>

          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-700 text-white">
              {application.name.split(" ").map(part=>part[0]).join("")}
            </div>
            <div>
              <p className="font-medium">{application.name}</p>
              <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                {application.kind}<Badge value={application.status}/>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              ["Email",application.email],
              ["Profession",application.profession],
              ["Application ID",application.id],
              ["Applied",formatDate(application.applied)]
            ].map(([label,value])=>
              <div key={label} className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                <p className="text-[11px] text-gray-500">{label}</p>
                <p className="mt-1 break-words text-xs font-medium">{"—"}</p>
              </div>
            )}
          </div>

          <div className="mt-4 rounded-lg bg-gray-50 p-3">
            <p className="text-xs text-gray-500">Bio</p>
            <p className="mt-2 text-xs leading-6 text-gray-600">{application.bio}</p>
          </div>

          <p className="mb-2 mt-4 text-xs text-gray-500">Skills</p>
          <div className="flex flex-wrap gap-2">
            {application.skills.map(skill=>
              <span key={skill} className="rounded-full bg-purple-50 px-3 py-1 text-xs text-purple-700">
                {skill}
              </span>
            )}
          </div>
        </section>

        <section>
          <SectionTitle>Position applied for</SectionTitle>
          <div className="rounded-xl bg-gray-50 p-4">
            <div className="flex justify-between gap-2">
              <p className="font-medium">{application.role}</p>
              <span className="rounded-full bg-purple-100 px-2.5 py-1 text-xs text-purple-700">
                {application.kind==="Student"?"Internship":"Freelance"}
              </span>
            </div>
            <p className="mt-3 flex items-center gap-2 text-xs text-gray-500">
              <Building2 size={14}/>{application.company}
            </p>
            <p className="mt-3 flex flex-wrap items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1"><Clock size={13}/>3 months</span>
              <span className="flex items-center gap-1"><MapPin size={13}/>Remote</span>
            </p>
            <p className="mt-3 text-xs leading-6 text-gray-600">
              Work with the team to contribute to projects and develop professional experience.
            </p>
          </div>
        </section>

        <section>
          <SectionTitle>Staff notes</SectionTitle>

          <div className="space-y-2">
            {application.notes.map((text,index)=>
              <div key={index} className="rounded-lg bg-gray-50 p-3">
                <p className="text-[11px] font-medium text-gray-600">Preview staff</p>
                <p className="mt-2 text-xs leading-5">{text}</p>
              </div>
            )}
            {!application.notes.length&&
              <p className="text-xs text-gray-500">No staff notes yet.</p>}
          </div>

          <textarea value={note}
            onChange={event=>setNote(event.target.value)}
            aria-label="Staff note"
            placeholder="Add a note for your team..."
            rows={3}
            maxLength={1000}
            className="mt-4 w-full resize-y rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-purple-600"/>

          <button type="button"
            disabled={!note.trim()}
            onClick={addNote}
            className={`${purple} mt-2 rounded-md px-4 py-2 text-xs disabled:opacity-40`}>
            Add Note
          </button>
        </section>

        <p className="text-xs text-gray-400">
          Fictional preview. Changes are temporary and no real application will be affected.
        </p>

      </div>

      <footer className="flex flex-wrap items-center gap-2 border-t border-gray-200 bg-white p-4">
        <button type="button" onClick={onClose}
          className="rounded border border-gray-200 px-4 py-2.5 text-gray-500">
          Close
        </button>

        {!terminal&&<>
          <button type="button"
            disabled={!application.assigned}
            onClick={()=>setConfirm("Rejected")}
            className="flex items-center gap-2 rounded border border-red-300 px-4 py-2.5 text-red-600 disabled:opacity-40">
            <X size={16}/>Reject
          </button>
          {nextStage&&<button type="button"
            disabled={!application.assigned}
            onClick={()=>setConfirm(nextStage)}
            className={`${purple} flex flex-1 items-center justify-center gap-2 rounded px-4 py-2.5 disabled:opacity-40`}>
            {nextLabels[nextStage]}<ArrowRight size={17}/>
          </button>}
        </>}
      </footer>

      {confirm&&<div className="absolute inset-0 z-20 flex items-center justify-center bg-black/30 p-5">
        <section role="alertdialog" aria-labelledby="stage-confirmation"
          className="w-full max-w-[350px] rounded-xl bg-white p-6 shadow-xl">
          <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${
            confirm==="Rejected"?"bg-red-50 text-red-600":"bg-purple-50 text-purple-700"
          }`}>
            {confirm==="Rejected"?<X size={24}/>:<Check size={24}/>}
          </div>

          <h3 id="stage-confirmation" className="mt-4 text-center font-semibold">
            {confirm==="Rejected"?"Reject application":`Move to ${confirm.toLowerCase()}`}
          </h3>
          <p className="mt-3 text-center text-xs leading-5 text-gray-500">
            Update {application.name}'s application in this preview?
            No real notifications will be sent.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-2">
            <button type="button" onClick={()=>setConfirm(null)}
              className="rounded border border-gray-300 px-3 py-2 text-sm">
              Cancel
            </button>
            <button type="button" autoFocus
              onClick={()=>{onUpdate({status:confirm});setConfirm(null)}}
              className={`rounded px-3 py-2 text-sm text-white ${
                confirm==="Rejected"?"bg-red-600":"bg-purple-700"
              }`}>
              Confirm
            </button>
          </div>
        </section>
      </div>}

    </div>
  </dialog>;
}

export default function Applications() {
  const [applications,setApplications]=useState<Application[]>([]);
  const [kind,setKind]=useState<"Student"|"Freelancer">("Student");
  const [status,setStatus]=useState("All");
  const [query,setQuery]=useState("");
  const [assignment,setAssignment]=useState("All");
  const [page,setPage]=useState(1);
  const [selectedId,setSelectedId]=useState<string|null>(null);

  const selected=applications.find(item=>item.id===selectedId);

  const filtered=applications.filter(item=>
    item.kind===kind&&
    (status==="All"||item.status===status)&&
    (assignment==="All"||
      (assignment==="Claimed"&&item.assigned!==null)||
      (assignment==="Unclaimed"&&item.assigned===null))&&
    `${item.name} ${item.profession} ${item.role} ${item.company}`
      .toLowerCase().includes(query.trim().toLowerCase())
  );

  const pageSize=10;
  const current=Math.min(page,Math.max(1,Math.ceil(filtered.length/pageSize)));
  const visible=filtered.slice((current-1)*pageSize,current*pageSize);

  const metrics=[
    {label:"Total applications",value:applications.length,Icon:Users,hint:"All applications",color:"bg-purple-50 text-purple-700"},
    {label:"Under review",value:applications.filter(a=>a.status==="Review").length,Icon:ClipboardList,hint:"Needs attention",color:"bg-orange-50 text-orange-700"},
    {label:"Interviews",value:applications.filter(a=>a.status==="Interview").length,Icon:ChartNoAxesColumn,hint:"In progress",color:"bg-green-50 text-green-700"},
    {label:"Offers",value:applications.filter(a=>a.status==="Offer").length,Icon:Star,hint:"Offer stage",color:"bg-purple-50 text-purple-700"},
  ];

  return <section className="text-sm text-[#160b21]">
    <p role="status" className="mb-4 text-xs text-gray-500">Admin candidate directory is not available in the inspected backend. No applicant records or totals are shown. Employer-only APIs cannot be used by administrators.</p>

    <div className="mb-6">
      <h1 className="text-xl font-semibold">Application management</h1>
      <p className="mt-2 text-gray-500">
        Review and manage student internship and freelancer job applications
      </p>
    </div>

    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map(({label,value,Icon,hint,color})=>
        <article key={label} className="rounded-2xl bg-white p-5 shadow-sm">
          <div className="flex justify-between gap-3">
            <div>
              <p className="text-gray-500">{label}</p>
              <p className="mt-4 text-3xl font-semibold">{"—"}</p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-50 text-purple-700">
              <Icon size={19}/>
            </span>
          </div>
          <span className={`mt-5 inline-flex rounded-full px-3 py-1 text-[11px] ${color}`}>
            {hint}
          </span>
        </article>
      )}
    </div>

    <div className="my-6 flex flex-wrap items-center justify-between gap-3">

      <div role="group" aria-label="Application type"
        className="flex flex-wrap gap-1 rounded-lg border border-gray-200 bg-gray-50 p-1">
        {(["Student","Freelancer"] as const).map(value=>
          <button key={value} type="button" aria-pressed={kind===value}
            onClick={()=>{setKind(value);setPage(1);setStatus("All");setAssignment("All")}}
            className={`rounded-md px-3 py-2 ${
              kind===value?purple:"text-gray-500 hover:bg-gray-100"
            }`}>
            {value} applications
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-3 text-gray-400"/>
          <input aria-label="Search applications"
            value={query}
            onChange={event=>{setQuery(event.target.value);setPage(1)}}
            placeholder="Search..."
            className={`${field} w-40 pl-9`}/>
        </div>

        <select aria-label="Filter assignment" value={assignment}
          onChange={event=>{setAssignment(event.target.value);setPage(1)}}
          className={field}>
          {["All","Claimed","Unclaimed"].map(value=>
            <option key={value} value={value}>
              {value==="All"?"All assignments":value}
            </option>
          )}
        </select>

        <select aria-label="Filter status" value={status}
          onChange={event=>{setStatus(event.target.value);setPage(1)}}
          className={field}>
          {["All",...stages,"Rejected"].map(value=>
            <option key={value}>{value}</option>
          )}
        </select>
      </div>
    </div>

    <div className="overflow-hidden rounded border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead className="bg-[#faf6fc]">
            <tr>
              {["Applicant","Role","Company","Applied","Status","Assigned","Action"].map(label=>
                <th key={label} scope="col" className="px-3 py-4 font-medium">{label}</th>
              )}
            </tr>
          </thead>
          <tbody>
            {visible.map(item=>
              <tr key={item.id} className="border-t border-gray-200">
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2">
                    <Avatar name={item.name}/>
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="mt-1 text-[11px] text-gray-500">{item.profession}</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3">
                  {item.role}<p className="mt-1 text-[11px] text-gray-500">{item.kind}</p>
                </td>
                <td className="px-3 py-3">{item.company}</td>
                <td className="whitespace-nowrap px-3 py-3 text-gray-500">{formatDate(item.applied)}</td>
                <td className="px-3 py-3"><Badge value={item.status}/></td>
                <td className="px-3 py-3">
                  {item.assigned?
                    <span className="inline-flex items-center gap-1 text-xs text-gray-600">
                      <Check size={13}/>{item.assigned}
                    </span>:
                    <span className="rounded-full border border-orange-300 px-2 py-1 text-xs text-orange-600">
                      Unclaimed
                    </span>
                  }
                </td>
                <td className="px-3 py-3">
                  <button type="button"
                    onClick={()=>setSelectedId(item.id)}
                    aria-label={`View ${item.name}'s application`}
                    className="text-xs font-medium text-purple-700 hover:underline">
                    View
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {!visible.length&&
        <div className="flex flex-col items-center py-20 text-center">
          <ClipboardList size={36} className="text-gray-300"/>
          <h2 className="mt-4 font-medium">Application directory unavailable</h2>
          <p className="mt-2 text-xs text-gray-500">Candidate management requires a dedicated administrator API.</p>
          <button type="button"
            onClick={()=>{setQuery("");setStatus("All");setAssignment("All");setPage(1)}}
            className="mt-4 text-sm text-purple-700">
            Clear filters
          </button>
        </div>
      }

      <PreviewPagination page={current}
        total={filtered.length} size={pageSize} onChange={setPage}/>

    </div>

    {selected&&<Details key={selected.id}
      application={selected}
      onClose={()=>setSelectedId(null)}
      onUpdate={patch=>setApplications(current=>
        current.map(item=>item.id===selected.id?{...item,...patch}:item)
      )}
    />}

  </section>;
}
