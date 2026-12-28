import { FreelancerDate } from "../preferences/FreelancerPreferences";
import React, { useState } from "react";
import { Download, FileText, ExternalLink, History } from "lucide-react";
import { getDeliverableAttachment, type Submission } from "../services/engagements.service";
export default function DeliverableHistory({id, submissions}: {id:string; submissions?:Submission[]}) {
 const [error,setError]=useState("");
 const [busy,setBusy]=useState("");
 if (!submissions?.length) return null;
 return <div className="mt-4 space-y-3">{submissions.map(s => <article key={s.id} className="rounded-xl border border-gray-200 bg-[#faf8fc] p-4 space-y-3 min-w-0">
 <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2 text-sm font-semibold text-gray-900"><History className="h-4 w-4 text-[#650b83]"/>Submission {s.version}</div><span className={`rounded-full px-3 py-1 text-xs font-medium ${s.status === "approved" ? "bg-green-100 text-green-800" : s.status === "revision_requested" ? "bg-amber-100 text-amber-800" : "bg-purple-100 text-purple-800"}`}>{s.status === "approved" ? "Approved" : s.status === "revision_requested" ? "Revision requested" : "Awaiting review"}</span></div>
 {s.created_at && <p className="text-xs text-gray-500"><FreelancerDate value={s.created_at} options={{day:"numeric",month:"short",year:"numeric"}} /></p>}
 {s.notes && <div><p className="text-xs font-semibold text-gray-500 mb-1">Submission notes</p><p className="text-sm whitespace-pre-wrap break-words text-gray-700">{s.notes}</p></div>}
 {s.links.filter(v=>/^https?:\/\//i.test(v)).map((v,i)=><a key={i} className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3 text-sm text-[#650b83] hover:bg-purple-50" href={v} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4 shrink-0"/><span className="min-w-0 break-all">{v}</span></a>)}
 {s.attachments.map(a=><button type="button" key={a.id} disabled={!!busy} className="flex w-full items-center gap-3 rounded-lg border border-gray-200 bg-white p-3 text-left hover:bg-purple-50 disabled:opacity-60" onClick={async()=>{try{setBusy(a.id);setError("");const url=URL.createObjectURL(await getDeliverableAttachment(id,a.id));const link=document.createElement("a");link.href=url;link.download=a.original_name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch{setError("Download failed. Please retry.");}finally{setBusy("");}}}><FileText className="h-5 w-5 shrink-0 text-[#650b83]"/><span className="min-w-0 flex-1"><span className="block break-all text-sm font-medium text-gray-800">{a.original_name}</span><span className="text-xs text-gray-500">{busy===a.id ? "Downloading..." : `${(a.size/1024).toFixed(1)} KB`}</span></span><Download className="h-4 w-4 shrink-0 text-[#650b83]"/></button>)}
 {s.revision_instructions && <div className="rounded-lg border border-amber-200 bg-amber-50 p-3"><p className="text-xs font-semibold text-amber-800">Revision instructions</p><p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-800">{s.revision_instructions}</p></div>}
 </article>)}{error && <p role="alert" className="text-sm text-red-700">{error}</p>}</div>;
}

