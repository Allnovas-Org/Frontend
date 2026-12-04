import React, { useState } from "react";
import { getDeliverableAttachment, type Submission } from "../services/engagements.service";
export default function DeliverableHistory({id, submissions}: {id:string; submissions?:Submission[]}) {
 const [error,setError]=useState("");
 return <div className="space-y-2">{submissions?.map(s => <div key={s.id} className="rounded-lg bg-purple-50 p-3 text-sm space-y-2 break-words"><p className="font-medium">Version {s.version} · {s.status.replaceAll("_"," ")}</p><p className="whitespace-pre-wrap">{s.notes}</p>{s.links.filter(v=>/^https?:\/\//i.test(v)).map((v,i)=><a key={i} className="block underline text-primary" href={v} target="_blank" rel="noopener noreferrer">{v}</a>)}{s.attachments.map(a=><button type="button" key={a.id} className="block underline text-primary" onClick={async()=>{try {setError("");const url=URL.createObjectURL(await getDeliverableAttachment(id,a.id));const link=document.createElement("a");link.href=url;link.download=a.original_name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch{setError("Download failed. Please retry.");}}}>{a.original_name}</button>)}{s.revision_instructions && <p className="whitespace-pre-wrap">Revision: {s.revision_instructions}</p>}</div>)}{error && <p role="alert">{error}</p>}</div>;
}

