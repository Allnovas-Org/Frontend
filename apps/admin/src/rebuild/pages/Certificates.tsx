import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import { useState, useRef } from "react";
import { Award, FileCheck2, Search, X } from "lucide-react";
import { Avatar } from "../components/PeoplePreview";
import { PreviewDialog } from "../components/PreviewDialog";
import PreviewPagination from "../components/PreviewPagination";
import {
  type CertificateRecord,
  type CertificateStatus
} from "../mocks/certificates";

import { adminCertificateApi as api } from "../../services/adminLearningApi";
import { useCertificateDashboard, certificateError, type CertificateKind } from "../../hooks/useCertificateDashboard";

const primary="rounded-md bg-[#710DB1] px-4 py-2.5 text-white";

function Badge({status}:{status:CertificateStatus}){

  const colors={
    Eligible:"bg-green-50 text-green-700",
    Issued:"bg-gray-100 text-gray-600",
    "Pending Approval":"bg-amber-50 text-amber-700",
    Revoked:"bg-red-50 text-red-600"
  };

  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs ${colors[status]}`}>
    • {status}
  </span>;
}

export default function Certificates(){

  const [kind,setKind]=useState<CertificateKind>("course");
  const [revision,setRevision]=useState(0);
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  const lock=useRef(false);
  const [tab,setTab]=useState<"Eligible Students"|"Issued Certificates">("Eligible Students");
  const [status,setStatus]=useState("All");
  const [query,setQuery]=useState("");
  const [page,setPage]=useState(1);
  const [selectedId,setSelectedId]=useState<string|null>(null);
  const [issueId,setIssueId]=useState<string|null>(null);
  const [generate,setGenerate]=useState(false);

  const data=useCertificateDashboard(tab,kind,page,query,
    ({Eligible:"eligible",Issued:"issued",Revoked:"revoked","Pending Approval":"pending"} as Record<string,string>)[status]||"",revision);
  const records:CertificateRecord[]=tab==="Eligible Students"?data.eligibility.map(r=>({
    id:r.enrollment_id,name:r.student_name||"Name unavailable",email:r.student_email,course:r.title,category:r.kind,tutor:"—",progress:r.progress_percentage,completed:"—",status:r.eligible?"Eligible":"Pending Approval"
  })):data.certificates.map(r=>({id:r.id,name:r.recipient_name,email:"—",course:r.title,category:r.kind,tutor:"—",progress:null,completed:"—",status:r.status==="issued"?"Issued":"Revoked",issuedAt:r.issued_at,downloadAvailable:r.download_available}));
  const selected=records.find(r=>r.id===selectedId);
  const issuing=records.find(r=>r.id===issueId);
  const eligible=records.filter(r=>r.status==="Eligible");
  const summaries=[
    ["Eligible Students",data.statistics?.eligible_students??"—"],
    ["Certificates Issued",data.statistics?.certificates_issued??"—"],
    ["Pending Approval",data.statistics?.pending_students??"—"],
    ["Issued This Month",data.statistics?.issued_this_month??"—"],
  ];
  const rows=records;
  async function issue(){
    if(!issuing||issuing.status!=="Eligible"||!data.statistics?.can_issue||lock.current)return;
    lock.current=true;setBusy(true);setNotice("");
    try { await api.issue(kind,issuing.id);setNotice("Official certificate issued.");setIssueId(null);setSelectedId(null);setTab("Issued Certificates");setStatus("All");setQuery("");setPage(1); }
    catch(e){setNotice(certificateError(e));}
    finally{lock.current=false;setBusy(false);setRevision(v=>v+1);}
  }

  async function revoke(record:CertificateRecord){
    if(record.status!=="Issued"||lock.current)return;

    lock.current=true;
    setBusy(true);
    setNotice("");

    try {
      const detail=await api.detail(record.id);

      if(!detail?.can_revoke){
        setNotice("You do not have permission to revoke this certificate.");
        return;
      }

      const reason=window.prompt(
        "Enter the official reason for revoking this certificate:"
      );

      if(!reason?.trim())return;

      if(!window.confirm(
        "Revoke this certificate? Its official verification status will change."
      ))return;

      await api.revoke(record.id,reason.trim());

      setNotice("Certificate successfully revoked.");
      setSelectedId(null);
    }catch(e){
      setNotice(certificateError(e));
    }finally{
      lock.current=false;
      setBusy(false);
      setRevision(v=>v+1);
    }
  }

  async function download(record:CertificateRecord){
    if(!record.downloadAvailable||lock.current)return;
    lock.current=true;setBusy(true);
    try{const blob=await api.download(record.id);const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`certificate-${record.id}.pdf`;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
    catch(e){setNotice(certificateError(e));}finally{lock.current=false;setBusy(false);}
  }

  return <section className="space-y-6 text-sm text-[#160b21]">

    {(notice||data.error||data.statisticsError)&&<p role="status" className="rounded-lg border border-purple-200 p-3">{notice||data.error||data.statisticsError}</p>}
    <button type="button" onClick={()=>setRevision(v=>v+1)} className="text-xs text-purple-700">Refresh records</button>

    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-xl font-semibold">Certificate Management</h1>
        <p className="mt-2 text-gray-500">
          Review student eligibility, issue certificates, and manage certificate records.
        </p>
      </div>

      <button type="button"
        disabled={busy||!data.statistics?.can_issue} onClick={()=>{setTab("Eligible Students");setStatus("All");setPage(1);setGenerate(true)}}
        className={`${primary} flex items-center gap-2`}>
        <FileCheck2 size={18}/>Generate Certificate
      </button>
    </div>

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

      {summaries.map(([label,value])=>
        <article key={label}
          className="min-h-[145px] rounded-2xl bg-white p-5 shadow-sm">

          <p className="text-sm text-gray-500">{label}</p>
          <p className="mt-5 text-3xl font-semibold">{value}</p>

        </article>
      )}

    </div>

    <div className="flex flex-wrap items-center justify-between gap-3">

      <div className="flex rounded-lg border border-gray-200 bg-gray-50 p-1">

        {["Eligible Students","Issued Certificates"].map(value=>
          <button key={value} type="button"
            aria-pressed={tab===value}
            onClick={()=>{setTab(value as typeof tab);setStatus("All");setPage(1)}}
            className={`rounded px-3 py-2 text-xs ${
              tab===value
              ?"border border-purple-300 bg-white text-purple-700"
              :"text-gray-600"
            }`}>
            {value}
          </button>
        )}

      </div>

      <div className="flex flex-wrap gap-2">

        <div className="relative">
          <Search size={15} className="absolute left-3 top-3 text-gray-400"/>
          <input aria-label="Search certificates"
            placeholder="Search..."
            value={query}
            onChange={e=>{setQuery(e.target.value);setPage(1)}}
            className="rounded-md border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-xs"/>
        </div>

        <AllnovaPremiumSelect aria-label="Certificate kind" value={kind} onChange={e=>{setKind(e.target.value as CertificateKind);setPage(1);setSelectedId(null);setIssueId(null)}} className="rounded-md border px-3 py-2"><option value="course">Courses</option><option value="path">Learning paths</option></AllnovaPremiumSelect>
        <AllnovaPremiumSelect aria-label="Certificate status"
          value={status}
          onChange={e=>{setStatus(e.target.value);setPage(1)}}
          className="rounded-md border border-gray-200 bg-white px-4 py-2 text-xs">

          {(tab==="Issued Certificates"
            ?["All","Issued","Revoked"]
            :["All","Eligible","Pending Approval"]
          ).map(value=><option key={value}>{value}</option>)}

        </AllnovaPremiumSelect>

      </div>

    </div>

    <div className="flex items-center justify-between">
      <h2 className="text-xs font-semibold uppercase tracking-wide">
        {tab==="Issued Certificates"?"Issued Certificates":"Recent Records"}
      </h2>
      <button type="button"
        onClick={()=>{setQuery("");setStatus("All");setPage(1)}}
        className="text-xs text-purple-700">
        View all
      </button>
    </div>

    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">

      <div className="overflow-x-auto">

        <table className="w-full min-w-[850px] text-left">

          <thead className="bg-[#faf6fc]">

            <tr>
              {["Student","Course","Tutor","Progress","Completed","Status","Action"].map(label=>
                <th key={label} scope="col"
                  className="px-3 py-4 text-xs font-medium">
                  {label}
                </th>
              )}
            </tr>

          </thead>

          <tbody>

            {rows.map(record=>
              <tr key={record.id} className="border-t border-gray-200">

                <td className="px-3 py-4">
                  <div className="flex items-center gap-2">
                    <Avatar name={record.name}/>
                    <div>
                      <p className="text-xs font-medium">{record.name}</p>
                      <p className="mt-1 text-[10px] text-gray-500">{record.email}</p>
                    </div>
                  </div>
                </td>

                <td className="px-3 py-4">
                  <p className="text-xs font-medium">{record.course}</p>
                  <p className="mt-1 text-[10px] text-gray-500">{record.category}</p>
                </td>

                <td className="px-3 py-4">
                  <div className="flex items-center gap-2 text-xs">
                    <Avatar name={record.tutor}/>
                    {record.tutor}
                  </div>
                </td>

                <td className="px-3 py-4">

                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-gray-100">

                      <div style={{width:`${record.progress??0}%`}}
                        className={`h-full rounded-full ${
                          record.progress===100?"bg-green-600":"bg-amber-400"
                        }`}/>

                    </div>

                    <span className={`text-xs ${
                      record.progress===100?"text-green-700":"text-amber-600"
                    }`}>
                      {record.progress==null?"—":`${record.progress}%`}
                    </span>

                  </div>

                </td>

                <td className="whitespace-nowrap px-3 py-4 text-xs">
                  {record.completed}
                </td>

                <td className="px-3 py-4">
                  <Badge status={record.status}/>
                </td>

                <td className="px-3 py-4">

                  <div className="flex items-center gap-3">

                    <button type="button"
                      disabled={busy||!data.statistics?.can_issue||record.status!=="Eligible"}
                      onClick={()=>setIssueId(record.id)}
                      className="rounded-full bg-[#710DB1] px-3 py-1.5 text-xs text-white disabled:bg-gray-300">

                      {record.status==="Issued"?"Issued":"Issue"}

                    </button>

                    <button type="button"
                      onClick={()=>setSelectedId(record.id)}
                      className="text-xs text-purple-700 hover:underline">
                      View
                    </button>

                  </div>

                </td>

              </tr>
            )}

          </tbody>

        </table>

      </div>

      {!rows.length&&
        <div className="py-16 text-center text-gray-500">
          <Award size={32} className="mx-auto mb-3 text-gray-300"/>
          {data.loading?"Loading records…":data.error?"Unable to load records.":"No matching certificate records."}
        </div>
      }

      <PreviewPagination page={page}
        total={data.count}
        size={25}
        onChange={setPage}/>

    </div>

    {selected&&!issueId&&
      <PreviewDialog title="Certificate Details"
        onClose={()=>setSelectedId(null)}>

        <div className="mb-5 flex items-center gap-3">
          <Avatar name={selected.name}/>
          <div>
            <p className="font-medium">{selected.name}</p>
            <p className="mt-1 text-xs text-gray-500">{selected.email}</p>
          </div>
        </div>

        <dl className="space-y-4">

          {[
            ["Certificate reference",selected.id],
            ["Course",selected.course],
            ["Tutor",selected.tutor],
            ["Progress",selected.progress==null?"—":`${selected.progress}%`],
            ["Completion date",selected.completed],
            ["Status",selected.status]
          ].map(([label,value])=>
            <div key={label} className="flex justify-between gap-3 border-b border-gray-100 pb-3 text-xs">
              <dt className="text-gray-500">{label}</dt>
              <dd className="text-right font-medium">{value}</dd>
            </div>
          )}

        </dl>

        <div className="mt-6 flex gap-2">

          <button type="button"
            disabled={busy||!selected.downloadAvailable} onClick={()=>void download(selected)}
            className="flex-1 rounded border border-purple-300 py-2 text-purple-700">
            Download official PDF
          </button>


          {selected.status==="Issued"&&
            <button
              type="button"
              disabled={busy}
              onClick={()=>void revoke(selected)}
              className="rounded border border-rose-200 px-3 py-2 text-rose-700 disabled:opacity-40">
              Revoke certificate
            </button>
          }

          {selected.status==="Eligible"&&data.statistics?.can_issue&&
            <button type="button"
              onClick={()=>setIssueId(selected.id)}
              className={primary}>
              Issue
            </button>
          }

        </div>

      </PreviewDialog>
    }

    {issuing&&
      <PreviewDialog title="Issue Certificate"
        onClose={()=>setIssueId(null)}>

        <div className="text-center">

          <Award size={40} className="mx-auto text-purple-700"/>

          <p className="mt-4 font-medium">
            Issue an official certificate to {issuing.name}?
          </p>

          <p className="mt-3 text-xs leading-5 text-gray-500">
            The server will revalidate eligibility before creating an official certificate.
          </p>

        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">

          <button type="button"
            onClick={()=>setIssueId(null)}
            className="rounded border border-gray-300 py-2">
            Cancel
          </button>

          <button type="button" onClick={issue}
            disabled={busy||!data.statistics?.can_issue||issuing.status!=="Eligible"}
            className={`${primary} disabled:opacity-40`}>
            Confirm
          </button>

        </div>

      </PreviewDialog>
    }

    {generate&&
      <PreviewDialog title="Generate Certificate"
        onClose={()=>setGenerate(false)}>

        <p className="mb-4 text-xs text-gray-500">
          Select an eligible student on this page.
        </p>

        {eligible.map(record=>
          <button key={record.id} type="button"
            onClick={()=>{setGenerate(false);setIssueId(record.id)}}
            className="flex w-full items-center gap-3 border-b border-gray-100 py-4 text-left">

            <Avatar name={record.name}/>

            <div>
              <p className="font-medium">{record.name}</p>
              <p className="mt-1 text-xs text-gray-500">{record.course}</p>
            </div>

          </button>
        )}

        {!eligible.length&&
          <p className="py-6 text-center text-gray-500">
            No eligible students on this page.
          </p>
        }

      </PreviewDialog>
    }

  </section>;
}
