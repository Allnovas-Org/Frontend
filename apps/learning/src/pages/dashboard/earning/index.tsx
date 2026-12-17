import { useState, type FormEvent } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BadgeDollarSign,
  Check,
  Clock3,
  CreditCard,
  Plus,
  Wallet,
  X,
} from "lucide-react";

type EarningTab = "Overview" | "Transactions";

export function EarningPage() {
  const [activeTab, setActiveTab] = useState<EarningTab>("Overview");
  const [payoutMethod, setPayoutMethod] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [notice, setNotice] = useState("");

  function savePayoutMethod(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const bank = String(formData.get("bank") ?? "");
    const account = String(formData.get("account") ?? "");
    setPayoutMethod(`${bank} ···· ${account.slice(-4)}`);
    setModalOpen(false);
    setNotice("Payout details saved for this preview. Secure payout processing is not connected.");
  }

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#7800B3]">Your creator workspace</p>
          <h1 className="mt-1 text-2xl font-bold text-gray-950">Earnings</h1>
          <p className="mt-1 text-sm text-gray-500">Track your learning rewards and manage your payout details.</p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-2 rounded-lg bg-[#7800B3] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#610895]">
          <Plus size={16} /> Set up payouts
        </button>
      </header>
      {notice && <p role="status" className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"><Check size={16} />{notice}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard icon={<Wallet size={19} />} label="Available balance" value="₦0.00" footnote="Ready for payout" accent="violet" />
        <MetricCard icon={<ArrowDownLeft size={19} />} label="Total earned" value="₦24,500" footnote="Since joining Allnova" accent="emerald" />
        <MetricCard icon={<Clock3 size={19} />} label="Pending" value="₦4,500" footnote="Processing in 2–5 business days" accent="amber" />
      </div>

      {!payoutMethod && (
        <section className="mt-5 flex flex-col items-center rounded-2xl border border-violet-100 bg-white px-6 py-10 text-center shadow-sm">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-50 text-[#7800B3]"><BadgeDollarSign size={25} /></span>
          <h2 className="mt-4 text-lg font-bold text-gray-900">Set up your payouts</h2>
          <p className="mt-1 max-w-md text-sm text-gray-500">Add a payout method to start receiving earnings from your learning activities.</p>
          <button type="button" onClick={() => setModalOpen(true)} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#7800B3] px-5 py-3 text-sm font-semibold text-white hover:bg-[#610895]"><Plus size={16} /> Add payout method</button>
        </section>
      )}

      {payoutMethod && (
        <section className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-[#7800B3]"><CreditCard size={21} /></span><div><h2 className="text-sm font-semibold text-gray-900">Payout method</h2><p className="mt-1 text-sm text-gray-500">{payoutMethod}</p></div></div>
          <button type="button" onClick={() => setModalOpen(true)} className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50">Update details</button>
        </section>
      )}

      <div className="mt-7 flex gap-5 border-b border-gray-200" role="tablist" aria-label="Earnings views">
        {(["Overview", "Transactions"] as const).map((tab) => <button key={tab} type="button" role="tab" aria-selected={activeTab === tab} onClick={() => setActiveTab(tab)} className={`border-b-2 px-1 pb-3 text-sm font-semibold ${activeTab === tab ? "border-[#7800B3] text-[#7800B3]" : "border-transparent text-gray-500 hover:text-gray-800"}`}>{tab}</button>)}
      </div>
      {activeTab === "Overview" ? (
        <section className="mt-5 rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold text-gray-900">Earning activity</h2><p className="mt-1 text-sm text-gray-500">Your learning reward activity over the last 30 days.</p></div><span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">Last 30 days</span></div>
          <div className="mt-8 flex h-48 items-end gap-3 border-b border-gray-100 px-1 sm:gap-6">
            {[42, 65, 50, 78, 60, 92, 70, 56, 83, 62, 100, 76].map((height, index) => <div key={index} className="flex flex-1 flex-col items-center gap-2"><div style={{ height: `${height}%` }} className={`w-full max-w-10 rounded-t-md ${index === 10 ? "bg-[#7800B3]" : "bg-violet-200"}`} /><span className="text-[10px] text-gray-400">{index + 1}</span></div>)}
          </div>
          <p className="mt-3 text-right text-xs text-gray-500">Reward activity · December</p>
        </section>
      ) : (
        <section className="mt-5 overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 px-5 py-4"><h2 className="font-bold text-gray-900">Transactions</h2><p className="mt-1 text-sm text-gray-500">Recent rewards and payouts.</p></div>
          <div className="divide-y divide-gray-100">
            {[["Course project review reward", "Dec 12, 2026", "+₦2,500", "Completed"], ["Community showcase bonus", "Dec 08, 2026", "+₦1,500", "Completed"], ["Monthly learning challenge", "Dec 02, 2026", "+₦500", "Pending"]].map(([label, date, amount, status]) => <div key={label} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"><ArrowDownLeft size={17} /></span><span><span className="block text-sm font-medium text-gray-800">{label}</span><span className="mt-1 block text-xs text-gray-500">{date}</span></span></div><div className="flex items-center gap-3"><span className="text-sm font-semibold text-gray-900">{amount}</span><span className={`rounded-full px-2.5 py-1 text-xs ${status === "Completed" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{status}</span></div></div>)}
          </div>
        </section>
      )}

      <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-gray-500"><ArrowUpRight size={14} className="mt-0.5 flex-shrink-0" /> Earnings and transactions shown are demonstration data. Connect the rewards and payout services to show verified balances.</p>

      {modalOpen && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-950/45 p-4"><section role="dialog" aria-modal="true" aria-labelledby="payout-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-4"><div><h2 id="payout-title" className="text-xl font-bold text-gray-950">Set up your payouts</h2><p className="mt-1 text-sm text-gray-500">Add a bank account to start receiving your earnings.</p></div><button type="button" onClick={() => setModalOpen(false)} aria-label="Close dialog" className="rounded-md p-1 text-gray-500 hover:bg-gray-100"><X size={18} /></button></div><form onSubmit={savePayoutMethod} className="mt-5 space-y-3"><label className="block text-sm font-medium text-gray-700">Bank name<select name="bank" required defaultValue="" className="mt-1.5 h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-[#7800B3]"><option value="" disabled>Select your bank</option>{["Access Bank", "First Bank", "GTBank", "UBA", "Zenith Bank"].map((bank) => <option key={bank}>{bank}</option>)}</select></label><label className="block text-sm font-medium text-gray-700">Account name<input name="name" required placeholder="Name on the account" className="mt-1.5 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-[#7800B3]" /></label><label className="block text-sm font-medium text-gray-700">Account number<input name="account" required inputMode="numeric" pattern="[0-9]{10}" minLength={10} maxLength={10} placeholder="10-digit account number" className="mt-1.5 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-[#7800B3]" /></label><button type="submit" className="mt-2 w-full rounded-lg bg-[#7800B3] py-3 text-sm font-semibold text-white hover:bg-[#610895]">Save payout details</button><p className="text-center text-xs text-gray-500">Payout verification is not connected in this preview.</p></form></section></div>}
    </div>
  );
}

function MetricCard({ icon, label, value, footnote, accent }: { icon: React.ReactNode; label: string; value: string; footnote: string; accent: string }) {
  const accents: Record<string, string> = { violet: "bg-violet-50 text-[#7800B3]", emerald: "bg-emerald-50 text-emerald-700", amber: "bg-amber-50 text-amber-700" };
  return <section className="rounded-2xl border border-gray-200 bg-white p-5"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${accents[accent]}`}>{icon}</span><p className="mt-4 text-sm text-gray-500">{label}</p><p className="mt-1 text-2xl font-bold text-gray-950">{value}</p><p className="mt-2 text-xs text-gray-500">{footnote}</p></section>;
}
