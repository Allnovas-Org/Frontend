import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import OperationsDirectory from "../components/OperationsDirectory";
import WithdrawalOperations from "../components/WithdrawalOperations";
import PaymentOperations from "../components/PaymentOperations";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDownLeft, ArrowUpRight, CalendarDays,
  CheckCircle2, Clock, CreditCard, Download,
  Eye, FileText, Search, Wallet, X,
} from "lucide-react";

import {
  Area, AreaChart, CartesianGrid, Cell,
  Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

import { Avatar } from "../components/PeoplePreview";
import PreviewPagination from "../components/PreviewPagination";

import {
  financialStatuses,
  statusColors, money,
  type FinancialRecord,
  type FinancialStatus,
} from "../mocks/finance";

import { LiveNotice } from "../components/LiveNotice";
import { useFinancialData, financialMoney } from "../../services/useFinancialData";
import { adminLearningApi } from "../../services/adminLearningApi";
import { loadPayments, loadStatistics, loadHistory, mapPayment } from "../data/liveFinance";

type Mode = "learning" | "freelancers" | "transactions";

const primary =
  "rounded-md bg-[#710DB1] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#60099a]";

const field =
  "rounded-md border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-600";

const statusStyles:Record<FinancialStatus,string>={
  Completed:"bg-green-50 text-green-700",
  Pending:"bg-amber-50 text-amber-700",
  Processing:"bg-blue-50 text-blue-700",
  Failed:"bg-red-50 text-red-700",
  Refunded:"bg-purple-50 text-purple-700",
};

function StatusBadge({status}:{status:FinancialStatus}){
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs ${statusStyles[status]}`}>
    <span className="h-1.5 w-1.5 rounded-full bg-current"/>
    {status==="Completed"?"Verified test":status}
  </span>;
}

function dateLabel(date:string){
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-GB",{
    day:"numeric",month:"short",year:"numeric"
  });
}

function exportRecords(rows:FinancialRecord[]){
  const escape=(value:unknown)=> {
    const raw=String(value);
    const safe=typeof value==="string" && (/^\s*[=+@-]|^[\t\r\n]/.test(raw)) ? "'"+raw : raw;
    return `"${safe.replaceAll('"','""')}"`;
  };

  const csv=[
    ["Reference","Name","Category","Description","Amount (NGN)","Date","Status","Method","Direction","Environment"],
    ...rows.map(row=>[
      row.id,row.name,row.category,row.description,
      row.amount,row.date,"Verified test",row.method,row.direction,"TEST ONLY"
    ])
  ].map(row=>row.map(escape).join(",")).join("\r\n");

  const url=URL.createObjectURL(
    new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8;"})
  );

  const link=document.createElement("a");
  link.href=url;
  link.download="allnova-verified-test-records.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

function Summary({totals,mode}:{totals:Awaited<ReturnType<typeof loadStatistics>>|null;mode:Mode}){
  const cards=[
    {label:mode==="freelancers"?"Total freelancer payments":"Total course payments",value:totals?.gross,hint:totals?`${totals.count} verified test records`:"Unavailable",Icon:Wallet,color:"bg-purple-50 text-purple-700"},
    {label:mode==="freelancers"?"Completed payouts":"Tutor earnings",value:totals?.tutor,hint:"Test only · not withdrawable",Icon:CheckCircle2,color:"bg-green-50 text-green-700"},
    {label:mode==="freelancers"?"Pending payments":"Allnova commission",value:totals?.commission,hint:"Test only",Icon:Clock,color:"bg-amber-50 text-amber-600"},
    {label:mode==="freelancers"?"Failed payouts":"Net platform revenue",value:totals?.net,hint:"Test only · after collection fees",Icon:CreditCard,color:"bg-red-50 text-red-600"},
  ];
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {cards.map(({label,value,hint,Icon,color})=>
      <article key={label}
        className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs text-gray-500">{label}</p>
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${color}`}>
            <Icon size={18}/>
          </span>
        </div>
        <p className="mt-3 text-xl font-semibold tracking-tight">
          {financialMoney(value)}
        </p>
        <p className="mt-3 text-[11px] text-gray-500">{hint}</p>
      </article>
    )}
  </div>;
}

function FinancialCharts({
  rows,mode,history,available
}:{rows:FinancialRecord[];mode:Mode;history:Awaited<ReturnType<typeof loadHistory>>|null;available:boolean}){
  const [period,setPeriod]=useState("6");

  const trend=(history ?? []).slice(-Number(period)).map(row=>({month:row.month,total:row.gross/100,course:row.gross/100}));

  const breakdown=financialStatuses.map(status=>({
    name:status==="Completed"?"Verified test":status,
    value:rows.filter(row=>row.status===status).length,
    color:statusColors[status],
  })).filter(item=>item.value>0);

  const chartMoney=(value:unknown)=>money(Number(value));

  const tickMoney=(value:number)=>
    value>=1000000
      ?`₦${(value/1000000).toFixed(1)}m`
      :`₦${Math.round(value/1000)}k`;

  return <div className={`grid gap-4 ${
    mode==="freelancers"
      ?"grid-cols-1"
      :"xl:grid-cols-[minmax(0,2.4fr)_minmax(240px,1fr)]"
  }`}>

    <article className="min-w-0 rounded-xl border border-gray-200 bg-white p-5">

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">
            {mode==="freelancers"?"Payment Overview":"Verified test payment overview"}
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Monthly reporting · UTC · test only
          </p>
        </div>

        <AllnovaPremiumSelect aria-label="Chart period"
          value={period}
          onChange={event=>setPeriod(event.target.value)}
          className="rounded border border-gray-200 bg-white px-3 py-2 text-xs">
          <option value="6">Last 6 months</option>
          <option value="3">Last 3 months</option>
        </AllnovaPremiumSelect>
      </div>

      <div className="mb-3 flex flex-wrap justify-end gap-4 text-xs text-gray-500">
        {(mode==="learning"
          ?[["#8b5bd1","Courses"],["#b4a1f3","Internships unavailable"]]
          :mode==="freelancers"
          ?[["#53bdb0","Completed"],["#e9b658","Pending"],["#ed8989","Failed"]]
          :[["#8b5bd1","Completed"]]
        ).map(([color,label])=>
          <span key={label} className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{backgroundColor:color}}/>
            {label}
          </span>
        )}
      </div>

      <div className="h-[250px] w-full">

        <ResponsiveContainer width="100%" height="100%">

          {mode==="freelancers"?
            <LineChart data={trend} margin={{top:8,right:12,left:0,bottom:0}}>

              <CartesianGrid vertical={false} stroke="#eeeaf1"/>
              <XAxis dataKey="month" axisLine={false} tickLine={false}
                tick={{fontSize:11,fill:"#8c8492"}}/>
              <YAxis axisLine={false} tickLine={false}
                tickFormatter={tickMoney}
                tick={{fontSize:10,fill:"#8c8492"}}/>
              <Tooltip formatter={chartMoney}/>

              <Line type="monotone" dataKey="completed"
                name="Completed" stroke="#53bdb0" strokeWidth={2}
                dot={false} isAnimationActive={false}/>
              <Line type="monotone" dataKey="pending"
                name="Pending" stroke="#e9b658" strokeWidth={2}
                dot={false} isAnimationActive={false}/>
              <Line type="monotone" dataKey="failed"
                name="Failed" stroke="#ed8989" strokeWidth={2}
                dot={false} isAnimationActive={false}/>
            </LineChart>
            :
            <AreaChart data={trend} margin={{top:8,right:12,left:0,bottom:0}}>

              <defs>
                <linearGradient id={`finance-fill-${mode}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a78bfa" stopOpacity={.25}/>
                  <stop offset="100%" stopColor="#a78bfa" stopOpacity={.02}/>
                </linearGradient>
              </defs>

              <CartesianGrid vertical={false} stroke="#eeeaf1"/>
              <XAxis dataKey="month" axisLine={false} tickLine={false}
                tick={{fontSize:11,fill:"#8c8492"}}/>
              <YAxis axisLine={false} tickLine={false}
                tickFormatter={tickMoney}
                tick={{fontSize:10,fill:"#8c8492"}}/>
              <Tooltip formatter={chartMoney}/>

              <Area type="monotone"
                dataKey={mode==="learning"?"course":"total"}
                name={mode==="learning"?"Courses":"Completed"}
                stroke="#8b5bd1"
                fill={`url(#finance-fill-${mode})`}
                strokeWidth={2}
                isAnimationActive={false}/>

              {mode==="learning"&&
                <Area type="monotone"
                  dataKey="internship"
                  name="Internships"
                  stroke="#b4a1f3"
                  fill="#ede9fe"
                  fillOpacity={.3}
                  strokeWidth={2}
                  isAnimationActive={false}/>
              }

            </AreaChart>
          }

        </ResponsiveContainer>

      </div>

    </article>

    {mode!=="freelancers"&&
      <article className="rounded-xl border border-gray-200 bg-white p-5">

        <h2 className="font-semibold">Payment Breakdown</h2>
        <p className="mt-1 text-xs text-gray-500">By transaction status</p>

        <div className="relative mx-auto mt-3 h-[160px] max-w-[220px]">

          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={breakdown}
                dataKey="value"
                nameKey="name"
                innerRadius={48}
                outerRadius={66}
                paddingAngle={3}
                stroke="none"
                isAnimationActive={false}>
                {breakdown.map(item=>
                  <Cell key={item.name} fill={item.color}/>
                )}
              </Pie>
              <Tooltip/>
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-xl font-semibold">{available?rows.length:"—"}</p>
            <p className="text-[10px] text-gray-500">Transactions</p>
          </div>

        </div>

        <div className="mt-3 space-y-3">

          {breakdown.map(item=>
            <div key={item.name} className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{backgroundColor:item.color}}/>
                <span className="text-gray-500">{item.name}</span>
              </div>
              <span className="font-medium">{item.value}</span>
            </div>
          )}

          {!breakdown.length&&
            <p className="text-center text-xs text-gray-500">No verified records to chart.</p>
          }

        </div>

      </article>
    }

  </div>;
}

function TutorWithdrawals(){
  const [page,setPage]=useState(1);
  const summary=useFinancialData(signal=>adminLearningApi.withdrawalSummary(signal),"withdrawal-summary");
  const records=useFinancialData(signal=>adminLearningApi.withdrawalRecords(page,signal),`withdrawals-${page}`);
  return <section className="rounded-xl border border-gray-200 bg-white p-5">
    <h2 className="font-semibold">Tutor withdrawals</h2>
    <p className="mt-2 text-xs text-gray-500">Read-only blocked test records. Bank transfers disabled.</p>
    <LiveNotice {...summary} note="Test withdrawal summary." />
    <p className="text-xs text-gray-500">Blocked records: {summary.data?.blocked_count ?? "—"} · Transferable: {financialMoney(summary.data?.transferable_minor)}</p>
    <LiveNotice {...records} note="Tutor withdrawal records, not freelancer payouts." />
    <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-xs"><thead className="bg-[#faf6fc]"><tr>{["Tutor ID","Amount","Fee","Net amount","Status","Created"].map(label=><th key={label} className="p-3">{label}</th>)}</tr></thead><tbody>{(records.data?.results??[]).map((r:any)=><tr key={r.id} className="border-t border-gray-100"><td className="p-3">{r.tutor_id}</td><td className="p-3">{financialMoney(r.amount_minor)}</td><td className="p-3">{financialMoney(r.fee_minor)}</td><td className="p-3">{financialMoney(r.net_minor)}</td><td className="p-3">{r.status}</td><td className="p-3">{r.created_at}</td></tr>)}</tbody></table></div>
    <div className="mt-3 flex justify-between text-xs"><button type="button" disabled={!records.data?.previous} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page}</span><button type="button" disabled={!records.data?.next} onClick={()=>setPage(p=>p+1)}>Next</button></div>
  </section>;
}

function PaymentDetails({
  record,onClose
}:{record:FinancialRecord;onClose:()=>void}){
  const ref=useRef<HTMLDialogElement>(null);

  useEffect(()=>{
    const dialog=ref.current;
    dialog?.showModal();
    return ()=>{if(dialog?.open)dialog.close()};
  },[]);

  const banner:Record<FinancialStatus,string>={
    Completed:"#16876a",
    Pending:"#a67b21",
    Processing:"#3179ca",
    Failed:"#a52d38",
    Refunded:"#7653b8",
  };

  const details=useFinancialData(signal=>adminLearningApi.financialTransaction(record.id,signal).then(mapPayment),record.id);
  const timeline=[{title:"Test payment verified",description:record.verifiedAt ?? "Verification time unavailable",done:true}];

  return <dialog ref={ref}
    aria-labelledby="financial-details-title"
    onCancel={event=>{event.preventDefault();onClose()}}
    className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[455px] bg-white p-0 text-[#160b21] shadow-2xl backdrop:bg-black/30">

    <div className="flex h-full flex-col">

      <header className="flex items-start justify-between border-b border-gray-100 p-5">
        <div>
          <h2 id="financial-details-title" className="font-semibold">
            Transaction Details
          </h2>
          <p className="mt-1 text-xs text-gray-500">{record.id}</p>
        </div>
        <button type="button" aria-label="Close details"
          onClick={onClose}
          className="rounded p-1 text-gray-400 hover:bg-gray-100">
          <X size={20}/>
        </button>
      </header>

      <div className="flex-1 space-y-6 overflow-y-auto p-5">

        <div className="rounded-xl p-5 text-white"
          style={{backgroundColor:banner[record.status]}}>
          <div className="flex justify-between gap-3 text-xs">
            <span>Transaction amount</span>
            <span className="rounded-full bg-white/20 px-3 py-1">
              Verified test
            </span>
          </div>
          <p className="mt-3 text-3xl font-semibold">{money(record.amount)}</p>
          <p className="mt-3 text-xs text-white/80">{dateLabel(record.date)}</p>
        </div>

        <section>
          <h3 className="mb-3 text-xs font-semibold">Payment information</h3>

          <dl className="divide-y divide-gray-100">

            {[
              ["Transaction ID",record.id],
              ["Payment type",record.category],
              ["Description",record.description],
              ["Amount",money(record.amount)],
              ["Date",dateLabel(record.date)],
              ["Payment method",record.method],
              ["Transaction direction",record.direction],
              ["Status","Verified test"]
            ].map(([label,value])=>
              <div key={label} className="flex justify-between gap-4 py-3 text-xs">
                <dt className="shrink-0 text-gray-500">{label}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            )}

          </dl>
        </section>

        <section>

          <h3 className="mb-3 text-xs font-semibold">
            {record.category==="Freelancer"?"Freelancer information":"Student information"}
          </h3>

          <div className="rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <Avatar name={record.name}/>
              <div>
                <p className="text-sm font-medium">{record.name}</p>
                <p className="mt-1 text-xs text-gray-500">{record.email}</p>
              </div>
            </div>
          </div>

        </section>

        <section>
          <h3 className="mb-3 text-xs font-semibold">Payment allocation</h3>
          <LiveNotice {...details} note="Verified test ledger detail." />
          {details.data?.allocation && <dl className="divide-y divide-gray-100">{Object.entries(details.data.allocation).map(([key,value])=><div key={key} className="flex justify-between py-2 text-xs"><dt>{key}</dt><dd>{financialMoney(value)}</dd></div>)}</dl>}
        </section>
        <section>

          <h3 className="mb-4 text-xs font-semibold">Transaction timeline</h3>

          <div className="space-y-5">

            {timeline.map((item,index)=>
              <div key={item.title} className="relative flex gap-3">

                {index<timeline.length-1&&
                  <div className="absolute left-[11px] top-6 h-full w-px bg-gray-200"/>
                }

                <span className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                  item.done?"bg-purple-100 text-purple-700":"bg-gray-100 text-gray-400"
                }`}>
                  {item.done?<CheckCircle2 size={14}/>:<Clock size={14}/>}
                </span>

                <div>
                  <p className="text-xs font-medium">{item.title}</p>
                  <p className="mt-1 text-[11px] text-gray-500">{item.description}</p>
                </div>

              </div>
            )}

          </div>

        </section>

        <p className="rounded-lg bg-gray-50 p-3 text-xs leading-5 text-gray-500">
          Verified test ledger record only. No real money, settlement, refund or transfer.
        </p>

      </div>

      <footer className="border-t border-gray-200 p-4">

        <button type="button"
          onClick={()=>exportRecords([record])}
          className={`${primary} flex w-full items-center justify-center gap-2`}>
          <Download size={16}/>Download test record
        </button>

        <button type="button" onClick={onClose}
          className="mt-2 w-full rounded-md border border-gray-200 py-2.5 text-sm text-gray-600">
          Close
        </button>

      </footer>

    </div>

  </dialog>;
}

export default function FinancialWorkspace({mode}:{mode:Mode}){

  const [query,setQuery]=useState("");
  const [status,setStatus]=useState("All");
  const [category,setCategory]=useState("All");
  const [method,setMethod]=useState("All");
  const [from,setFrom]=useState("");
  const [to,setTo]=useState("");
  const [sort,setSort]=useState("Newest");
  const [page,setPage]=useState(1);
  const [selected,setSelected]=useState<FinancialRecord|null>(null);

  useEffect(()=>{setSelected(null);setPage(1);},[mode]);
  const enabled=mode!=="freelancers";
  const payments=useFinancialData(signal=>enabled?loadPayments(signal):Promise.resolve(null),mode+"-payments");
  const statistics=useFinancialData(signal=>enabled?loadStatistics(signal):Promise.resolve(null),mode+"-stats");
  const history=useFinancialData(signal=>enabled?loadHistory(signal):Promise.resolve(null),mode+"-history");
  const internship=useFinancialData(signal=>mode==="learning"?adminLearningApi.internshipFinancialStatus(signal):Promise.resolve(null),mode+"-internship");
  const records:FinancialRecord[]=enabled?(payments.data??[]):[];

  const filtered=records.filter(row=>
    (status==="All"||row.status===status)&&
    (category==="All"||row.category===category)&&
    (method==="All"||row.method===method)&&
    (!from||row.date>=from)&&
    (!to||row.date<=to)&&
    `${row.id} ${row.name} ${row.description} ${row.email}`
      .toLowerCase().includes(query.trim().toLowerCase())
  ).sort((a,b)=>{
    if(sort==="Amount: high to low")return b.amount-a.amount;
    if(sort==="Amount: low to high")return a.amount-b.amount;
    if(sort==="Oldest")return a.date.localeCompare(b.date);
    return b.date.localeCompare(a.date);
  });

  const pageSize=10;

  const current=Math.min(page,Math.max(1,Math.ceil(filtered.length/pageSize)));

  const visible=filtered.slice((current-1)*pageSize,current*pageSize);

  const title={
    learning:"Course & Internship Payments",
    freelancers:"Freelancer Payments",
    transactions:"Transactions Management",
  }[mode];

  const subtitle={
    learning:"Verified course test payments · internship processing unavailable",
    freelancers:"Freelancer payment reporting not yet available",
    transactions:"Verified course test transactions only",
  }[mode];

  function reset(){
    setQuery("");
    setStatus("All");
    setCategory("All");
    setMethod("All");
    setFrom("");
    setTo("");
    setSort("Newest");
    setPage(1);
  }

  return <section className="space-y-6 text-sm text-[#160b21]">

    {enabled ? <>
      <LiveNotice {...payments} note="Verified course test records only. No live money, refunds or settlements."/>
      {(statistics.loading||statistics.error)&&<LiveNotice {...statistics}/>}
      {(history.loading||history.error)&&<LiveNotice {...history}/>}
    </> : <p role="status" className="text-xs text-gray-500">Freelancer payment reporting is unavailable. No sample balances are displayed.</p>}

    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="mt-2 text-gray-500">{subtitle}</p>
      </div>

      <button type="button"
        disabled={!filtered.length}
        onClick={()=>exportRecords(filtered)}
        className={`${primary} flex items-center gap-2 disabled:opacity-40`}>
        <Download size={16}/>Export Report
      </button>
    </div>

    <Summary totals={enabled?statistics.data:null} mode={mode}/>

    <FinancialCharts rows={records} mode={mode} history={enabled?history.data:null} available={enabled&&payments.data!==null}/>

    {mode==="learning"&&
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
        <div className="flex items-center gap-3 text-amber-800">
          <Clock size={19}/>
          <div>
            <p className="text-xs font-semibold">Internship payments</p>
            <p className="mt-1 text-xs">
              {internship.loading?"Checking availability…":internship.error?"Availability check failed.":internship.data?.available===false?"Internship payment processing is unavailable.":"Internship reporting not verified."}
            </p>
          </div>
        </div>
        <button type="button"
          disabled={!internship.error} onClick={internship.retry}
          className="rounded-md border border-amber-300 bg-white px-3 py-2 text-xs text-amber-800">
          Retry availability
        </button>
      </div>
    }

    <div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">
            {mode==="transactions"?"Transaction History":"Payment History"}
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            View and filter financial records
          </p>
        </div>

        <span className="text-xs text-gray-500">{enabled&&payments.data!==null?filtered.length:"—"} records</span>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">

        <div className="relative">
          <Search size={15} className="absolute left-3 top-3 text-gray-400"/>
          <input aria-label="Search financial records"
            value={query}
            onChange={event=>{setQuery(event.target.value);setPage(1)}}
            placeholder="Search..."
            className={`${field} w-44 pl-9`}/>
        </div>

        {mode!=="freelancers"&&
          <AllnovaPremiumSelect aria-label="Filter payment category"
            value={category}
            onChange={event=>{setCategory(event.target.value);setPage(1)}}
            className={field}>
            {["All","Course","Internship",...(mode==="transactions"?["Freelancer"]:[])].map(value=>
              <option key={value} value={value}>
                {value==="All"?"All types":value}
              </option>
            )}
          </AllnovaPremiumSelect>
        }

        <AllnovaPremiumSelect aria-label="Filter payment status"
          value={status}
          onChange={event=>{setStatus(event.target.value);setPage(1)}}
          className={field}>
          {["All",...financialStatuses].map(value=>
            <option key={value} value={value}>{value==="All"?"All statuses":value}</option>
          )}
        </AllnovaPremiumSelect>

        <AllnovaPremiumSelect aria-label="Filter payment method"
          value={method}
          onChange={event=>{setMethod(event.target.value);setPage(1)}}
          className={field}>
          {["All","Paystack test"].map(value=>
            <option key={value} value={value}>{value==="All"?"All methods":value}</option>
          )}
        </AllnovaPremiumSelect>

        <AllnovaPremiumSelect aria-label="Sort financial records"
          value={sort}
          onChange={event=>{setSort(event.target.value);setPage(1)}}
          className={field}>
          {["Newest","Oldest","Amount: high to low","Amount: low to high"].map(value=>
            <option key={value}>{value}</option>
          )}
        </AllnovaPremiumSelect>

      </div>

      <div className="mb-5 flex flex-wrap items-end gap-3">

        <CalendarDays size={19} className="mb-2 text-gray-400"/>

        <label className="text-[11px] text-gray-500">
          From
          <input type="date" value={from} max={to||undefined}
            onChange={event=>{setFrom(event.target.value);setPage(1)}}
            className={`${field} mt-1 block`}/>
        </label>

        <label className="text-[11px] text-gray-500">
          To
          <input type="date" value={to} min={from||undefined}
            onChange={event=>{setTo(event.target.value);setPage(1)}}
            className={`${field} mt-1 block`}/>
        </label>

        <button type="button" onClick={reset}
          className="mb-1 rounded px-3 py-2 text-xs text-purple-700 hover:bg-purple-50">
          Clear filters
        </button>

      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">

        <div className="overflow-x-auto">

          <table className="w-full min-w-[900px] text-left">

            <thead className="bg-[#faf6fc]">
              <tr>
                {[
                  "Transaction ID",
                  mode==="freelancers"?"Freelancer":"Student",
                  "Type",
                  "Amount",
                  "Date",
                  "Method",
                  "Status",
                  "Action"
                ].map(label=>
                  <th key={label} scope="col"
                    className="whitespace-nowrap px-3 py-4 text-xs font-medium">
                    {label}
                  </th>
                )}
              </tr>
            </thead>

            <tbody>

              {visible.map(row=>
                <tr key={row.id}
                  className="border-t border-gray-100 transition hover:bg-gray-50">

                  <td className="whitespace-nowrap px-3 py-4 text-xs font-medium">
                    {row.id}
                  </td>

                  <td className="px-3 py-4">
                    <div className="flex items-center gap-2">
                      <Avatar name={row.name}/>
                      <div>
                        <p className="whitespace-nowrap text-xs font-medium">{row.name}</p>
                        <p className="mt-1 whitespace-nowrap text-[10px] text-gray-500">{row.email}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-3 py-4 text-xs">
                    <div>{row.category}</div>
                    <p className="mt-1 max-w-32 truncate text-[10px] text-gray-500"
                      title={row.description}>
                      {row.description}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-3 py-4 text-xs font-semibold">
                    <span className="flex items-center gap-1">
                      {row.direction==="Credit"
                        ?<ArrowDownLeft size={13} className="text-green-600"/>
                        :<ArrowUpRight size={13} className="text-gray-500"/>}
                      {money(row.amount)}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-3 py-4 text-xs text-gray-500">
                    {dateLabel(row.date)}
                  </td>

                  <td className="whitespace-nowrap px-3 py-4 text-xs text-gray-500">
                    {row.method}
                  </td>

                  <td className="px-3 py-4">
                    <StatusBadge status={row.status}/>
                  </td>

                  <td className="px-3 py-4">

                    <button type="button"
                      onClick={()=>setSelected(row)}
                      aria-label={`View transaction ${row.id}`}
                      className="flex items-center gap-1 rounded px-2 py-1 text-xs text-purple-700 hover:bg-purple-50">
                      <Eye size={15}/>View
                    </button>

                  </td>

                </tr>
              )}

            </tbody>

          </table>

        </div>

        {!visible.length&&
          <div className="flex flex-col items-center py-16 text-center">

            <FileText size={36} className="text-gray-300"/>

            <h3 className="mt-4 font-medium">{!enabled?"Financial reporting unavailable":payments.loading?"Loading financial records…":payments.error?"Unable to load financial records":"No verified test records found"}</h3>

            <p className="mt-2 text-xs text-gray-500">
              Only verified course test records are included.
            </p>

            <button type="button" onClick={reset}
              className="mt-4 text-sm text-purple-700">
              Reset filters
            </button>

          </div>
        }

        <PreviewPagination page={current}
          total={filtered.length}
          size={pageSize}
          onChange={setPage}/>

      </div>

    </div>

    {mode==="freelancers" && <OperationsDirectory
      title="Contract milestone amounts"
      description="Agreed contract amounts, not payments or available earnings. Completion does not establish settlement. Currency is inherited from the project."
      endpoint="/api/v1/admin/finance/contract-milestones/"
      columns={[
        {key:"project",label:"Project"},
        {key:"description",label:"Milestone"},
        {key:"contract_amount",label:"Contract amount"},
        {key:"status",label:"Work status"},
        {key:"due_date",label:"Due date",format:"date"},
        {key:"contract_id",label:"Contract reference"},
      ]}
    />}

    {enabled && (
      <>
        <PaymentOperations />
        <WithdrawalOperations />
      </>
    )}
    {enabled&&selected&&payments.data?.some(row=>row.id===selected.id)&&
      <PaymentDetails key={selected.id}
        record={selected}
        onClose={()=>setSelected(null)}/>
    }

  </section>;
}
