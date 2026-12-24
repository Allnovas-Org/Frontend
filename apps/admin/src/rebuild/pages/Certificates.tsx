import { useState } from "react";
import { Award, FileCheck2, Search, X } from "lucide-react";
import { Avatar, PreviewNotice } from "../components/PeoplePreview";
import { PreviewDialog } from "../components/PreviewDialog";
import PreviewPagination from "../components/PreviewPagination";
import {
  initialCertificates,
  type CertificateRecord,
  type CertificateStatus
} from "../mocks/certificates";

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

  const [records,setRecords]=useState(initialCertificates);
  const [tab,setTab]=useState("Eligible Students");
  const [status,setStatus]=useState("All");
  const [query,setQuery]=useState("");
  const [page,setPage]=useState(1);
  const [selectedId,setSelectedId]=useState<string|null>(null);
  const [issueId,setIssueId]=useState<string|null>(null);
  const [generate,setGenerate]=useState(false);
  const [preview,setPreview]=useState(false);

  const selected=records.find(record=>record.id===selectedId);
  const issuing=records.find(record=>record.id===issueId);

  const eligible=records.filter(record=>record.status==="Eligible");
  const issued=records.filter(record=>record.status==="Issued");

  const month=new Date().toISOString().slice(0,7);

  const summaries=[
    ["Eligible Students",eligible.length],
    ["Certificates Issued",issued.length],
    ["Pending Approval",records.filter(r=>r.status==="Pending Approval").length],
    ["Issued This Month",issued.filter(r=>r.issuedAt?.startsWith(month)).length],
  ];

  const filtered=records.filter(record=>
    (tab==="Issued Certificates"
      ?["Issued","Revoked"].includes(record.status)
      :true)&&
    (status==="All"||record.status===status)&&
    `${record.name} ${record.course} ${record.id}`.toLowerCase()
      .includes(query.trim().toLowerCase())
  );

  const size=8;
  const current=Math.min(page,Math.max(1,Math.ceil(filtered.length/size)));
  const rows=filtered.slice((current-1)*size,current*size);

  function issue(){
    if(!issuing||issuing.status!=="Eligible")return;

    setRecords(current=>current.map(record=>
      record.id===issuing.id
        ?{
          ...record,
          status:"Issued",
          issuedAt:new Date().toISOString().slice(0,10)
        }
        :record
    ));

    setIssueId(null);
  }

  return <section className="space-y-6 text-sm text-[#160b21]">

    <PreviewNotice/>

    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-xl font-semibold">Certificate Management</h1>
        <p className="mt-2 text-gray-500">
          Review student eligibility, issue certificates, and manage certificate records.
        </p>
      </div>

      <button type="button"
        onClick={()=>setGenerate(true)}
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
            onClick={()=>{setTab(value);setStatus("All");setPage(1)}}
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

        <select aria-label="Certificate status"
          value={status}
          onChange={e=>{setStatus(e.target.value);setPage(1)}}
          className="rounded-md border border-gray-200 bg-white px-4 py-2 text-xs">

          {(tab==="Issued Certificates"
            ?["All","Issued","Revoked"]
            :["All","Eligible","Issued","Pending Approval","Revoked"]
          ).map(value=><option key={value}>{value}</option>)}

        </select>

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

                      <div style={{width:`${record.progress}%`}}
                        className={`h-full rounded-full ${
                          record.progress===100?"bg-green-600":"bg-amber-400"
                        }`}/>

                    </div>

                    <span className={`text-xs ${
                      record.progress===100?"text-green-700":"text-amber-600"
                    }`}>
                      {record.progress}%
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
                      disabled={record.status!=="Eligible"}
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
          No matching certificate records.
        </div>
      }

      <PreviewPagination page={current}
        total={filtered.length}
        size={size}
        onChange={setPage}/>

    </div>

    {selected&&!preview&&!issueId&&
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
            ["Progress",`${selected.progress}%`],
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
            onClick={()=>setPreview(true)}
            className="flex-1 rounded border border-purple-300 py-2 text-purple-700">
            Preview Certificate
          </button>

          {selected.status==="Eligible"&&
            <button type="button"
              onClick={()=>setIssueId(selected.id)}
              className={primary}>
              Issue
            </button>
          }

        </div>

      </PreviewDialog>
    }

    {selected&&preview&&
      <PreviewDialog title="Certificate Preview"
        onClose={()=>setPreview(false)}>

        <div className="relative overflow-hidden border-4 border-double border-purple-700 bg-white p-8 text-center">

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="-rotate-30 text-4xl font-bold text-purple-100">
              SAMPLE
            </span>
          </div>

          <div className="relative">

            <p className="font-bold tracking-widest text-purple-800">
              ALLNOVA
            </p>

            <Award size={45} className="mx-auto my-5 text-purple-700"/>

            <h2 className="text-xl font-serif">Certificate of Completion</h2>

            <p className="mt-5 text-xs text-gray-500">Presented to</p>

            <p className="mt-2 text-xl font-semibold">{selected.name}</p>

            <p className="mt-4 text-xs text-gray-600">
              For completing the preview course
            </p>

            <p className="mt-2 font-medium">{selected.course}</p>

            <p className="mt-5 text-xs text-gray-500">{selected.id}</p>

            <p className="mt-3 text-[10px] font-semibold text-red-600">
              NOT A VALID CERTIFICATE
            </p>

          </div>

        </div>

        <button type="button"
          onClick={()=>setPreview(false)}
          className="mt-5 w-full rounded bg-purple-700 py-2 text-white">
          Back
        </button>

      </PreviewDialog>
    }

    {issuing&&
      <PreviewDialog title="Issue Certificate"
        onClose={()=>setIssueId(null)}>

        <div className="text-center">

          <Award size={40} className="mx-auto text-purple-700"/>

          <p className="mt-4 font-medium">
            Issue a preview certificate to {issuing.name}?
          </p>

          <p className="mt-3 text-xs leading-5 text-gray-500">
            This changes fictional local data only.
            No valid certificate will be created or sent.
          </p>

        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">

          <button type="button"
            onClick={()=>setIssueId(null)}
            className="rounded border border-gray-300 py-2">
            Cancel
          </button>

          <button type="button" onClick={issue}
            disabled={issuing.status!=="Eligible"}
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
          Select an eligible fictional student.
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
            No eligible preview students.
          </p>
        }

      </PreviewDialog>
    }

  </section>;
}
