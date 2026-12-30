import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import InternshipOperations from "../components/InternshipOperations";
import {useEffect,useRef,useState} from "react";
import {Users,ClipboardList,ChartNoAxesColumn,Star,Search,X} from "lucide-react";
import {Avatar} from "../components/PeoplePreview";
import PreviewPagination from "../components/PreviewPagination";
import {liveWorkflow,type LiveApplication} from "../data/liveWorkflow";
import {date,money,label,useWorkflowPage} from "../data/workflowDisplay";
const purple="bg-[#710DB1] text-white";
const field="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-600";
function Details({id,kind,onClose}:{id:string;kind:"Student"|"Freelancer";onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);const [data,setData]=useState<LiveApplication|null>(null);const [error,setError]=useState("");
 useEffect(()=>{const d=ref.current;d?.showModal();const c=new AbortController();liveWorkflow.application(kind==="Student"?"students":"freelancers",id,c.signal).then(v=>{if(!c.signal.aborted)setData(v)}).catch(e=>{if(!c.signal.aborted)setError(String(e))});return ()=>{c.abort();d?.close()}},[id,kind]);
 return <dialog ref={ref} onCancel={e=>{e.preventDefault();onClose()}} className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[540px] bg-white p-0 shadow-2xl backdrop:bg-black/30"><header className="flex justify-between border-b p-6"><h2 className="font-semibold">{data?.applicant_name||"Application details"}</h2><button onClick={onClose} aria-label="Close"><X size={20}/></button></header><div className="space-y-6 p-6">{data?<><p>{data.project_title||data.internship_title}</p><p>Status: {label(data.status)}</p>{data.engagement_status&&<p>Engagement: {label(data.engagement_status)}</p>}{data.proposed_amount!=null&&<p>Proposed amount: {money(data.proposed_amount,data.currency)}</p>}<section><h3 className="font-semibold">Cover letter</h3><p className="mt-2 whitespace-pre-wrap break-words">{data.cover_letter||"Not provided"}</p></section>{data.portfolio_url&&<p className="break-all">Portfolio: {data.portfolio_url}</p>}<section><h3 className="font-semibold">Status history</h3>{data.history?.length?data.history.map((h,i)=><p key={i}>{date(h.created_at)} · {label(h.previous_status)} → {label(h.new_status)}</p>):<p>History unavailable.</p>}</section><p className="text-gray-500">Read-only record. Hiring decisions and staff notes are unavailable.</p></>:<p role="status">{error||"Loading application…"}</p>}</div></dialog>;
}
export default function Applications(){
 const [kind,setKind]=useState<"Student"|"Freelancer">("Student"),[status,setStatus]=useState("All"),[query,setQuery]=useState(""),[page,setPage]=useState(1),[selectedId,setSelectedId]=useState<string|null>(null);
 const statuses=kind==="Student"?["submitted","under_review","shortlisted","interview","offered","accepted","declined","rejected","withdrawn","in_progress","completed","cancelled"]:["submitted","withdrawn"];
 const {rows:visible,count,loading,error}=useWorkflowPage<LiveApplication>(kind==="Student"?"students":"freelancers",page,query,status);
 const metrics=[{label:"Total matching applications",value:count,Icon:Users,hint:"Current filters",color:"bg-purple-50 text-purple-700"},...[["Under review",ClipboardList],["Interviews",ChartNoAxesColumn],["Offers",Star]].map(([name,icon])=>({label:name as string,value:null,Icon:icon as typeof Users,hint:"Aggregate unavailable",color:"bg-purple-50 text-purple-700"}))];
  return <section className="text-sm text-[#160b21]">
    <p role="status" className="mb-4 text-xs text-gray-500">Read-only administrator oversight. Hiring decisions and staff assignments are unavailable.</p>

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
              <p className="mt-4 text-3xl font-semibold">{value ?? "—"}</p>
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
            onClick={()=>{setKind(value);setPage(1);setStatus("All");setSelectedId(null)}}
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

        <AllnovaPremiumSelect aria-label="Filter status" value={status}
          onChange={event=>{setStatus(event.target.value);setPage(1)}}
          className={field}>
          {["All",...statuses].map(value=>
            <option key={value}>{label(value)}</option>
          )}
        </AllnovaPremiumSelect>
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
                    <Avatar name={item.applicant_name}/>
                    <div>
                      <p className="font-medium">{item.applicant_name}</p>
                      <p className="mt-1 text-[11px] text-gray-500">{kind}</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3">
                  {item.project_title || item.internship_title}<p className="mt-1 text-[11px] text-gray-500">{kind}</p>
                </td>
                <td className="px-3 py-3">{item.company_name || "—"}</td>
                <td className="whitespace-nowrap px-3 py-3 text-gray-500">{date(item.submitted_at || item.created_at)}</td>
                <td className="px-3 py-3"><span className="rounded-full bg-purple-50 px-2 py-1 text-xs text-purple-700">{label(item.status)}</span></td>
                <td className="px-3 py-3">
                  <span className="text-gray-500">Unavailable</span>
                </td>
                <td className="px-3 py-3">
                  <button type="button"
                    onClick={()=>setSelectedId(item.id)}
                    aria-label={`View ${item.applicant_name}'s application`}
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
          <h2 className="mt-4 font-medium">{loading ? "Loading applications…" : error || "No matching applications"}</h2>
          <p className="mt-2 text-xs text-gray-500">Read-only application records.</p>
          <button type="button"
            onClick={()=>{setQuery("");setStatus("All");setSelectedId(null);setPage(1)}}
            className="mt-4 text-sm text-purple-700">
            Clear filters
          </button>
        </div>
      }

      <PreviewPagination page={page}
        total={count ?? 0} size={20} onChange={setPage}/>

    </div>

    {kind === "Student" && <InternshipOperations />}
    {selectedId&&<Details key={selectedId} id={selectedId} kind={kind} onClose={()=>setSelectedId(null)}/>}
  </section>;
}
