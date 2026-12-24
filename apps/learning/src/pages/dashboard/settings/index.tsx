import { PresencePreferences } from "../../../shared/components/PresencePreferences";
import { useState, type FormEvent, type ReactNode } from "react";
import {
  Bell,
  CircleHelp,
  CreditCard,
  LockKeyhole,
  UserRound,
  SlidersHorizontal,
  Check,
  Eye,
  EyeOff,
  Plus,
  ShieldCheck,
  Trash2,
  X,
  WalletCards,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuthSession } from "../../../shared/hooks/useAuthSession";
import { useSessionRole } from "../../../shared/hooks/useSessionRole";

type SettingsTab =
  | "Account"
  | "Profile"
  | "Notifications"
  | "Security"
  | "Payment & Billing"
  | "Preferences"
  | "Help & Support";

const settingsTabs: { label: SettingsTab; icon: typeof UserRound }[] = [
  { label: "Account", icon: UserRound },
  { label: "Profile", icon: UserRound },
  { label: "Notifications", icon: Bell },
  { label: "Security", icon: ShieldCheck },
  { label: "Payment & Billing", icon: CreditCard },
  { label: "Preferences", icon: SlidersHorizontal },
  { label: "Help & Support", icon: CircleHelp },
];

export function SettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get("tab") === "notifications" ? "Notifications" : "Account") as SettingsTab;
  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);
  const [notice, setNotice] = useState("");
  const [revoking, setRevoking] = useState(false);
  const [securityError, setSecurityError] = useState("");
  const { signOutAll } = useAuthSession();
  const { setRegistrationRole } = useSessionRole();
  const navigate = useNavigate();

  async function revokeAllSessions() {
    if (revoking) return;

    if (!window.confirm("Log out from all devices? This will also sign you out here.")) {
      return;
    }

    setRevoking(true);
    setSecurityError("");

    try {
      await signOutAll();
      setRegistrationRole(null);
      navigate("/signin", {
        replace: true,
        state: { signedOutAll: true },
      });
    } catch (error) {
      setSecurityError(
        error instanceof Error
          ? error.message
          : "Unable to revoke sessions. Please try again."
      );
    } finally {
      setRevoking(false);
    }
  }

  function chooseTab(tab: SettingsTab) {
    setActiveTab(tab);
    setSearchParams(tab === "Notifications" ? { tab: "notifications" } : {});
    setNotice("");
  }

  return (
    <div className="mx-auto max-w-6xl">
      {securityError && (
        <p role="alert" className="mb-4 text-sm text-rose-600">
          {securityError}
        </p>
      )}
      {notice && <p role="status" className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"><Check size={16} />{notice}</p>}
      <div className="grid gap-5 md:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside>
          <h1 className="mb-3 px-3 text-lg font-bold text-gray-950">Settings</h1>
          <nav aria-label="Settings sections" className="flex gap-1 overflow-x-auto pb-2 md:flex-col md:overflow-visible">
            {settingsTabs.map(({ label, icon: Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => chooseTab(label)}
                aria-current={activeTab === label ? "page" : undefined}
                className={`flex flex-shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition md:w-full ${
                  activeTab === label
                    ? "bg-[#16051f] text-white"
                    : "text-gray-600 hover:bg-white hover:text-gray-950"
                }`}
              >
                <Icon size={16} strokeWidth={1.7} />{label}
              </button>
            ))}
          </nav>
          <p className="mt-4 hidden rounded-lg bg-violet-50 p-3 text-xs leading-5 text-violet-900 md:block">
            Manage your account, security, and learning preferences.
          </p>
        </aside>
        <main className="min-w-0">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-gray-950">{activeTab}</h2>
            <p className="mt-1 text-sm text-gray-500">{getSubtitle(activeTab)}</p>
          </div>
          {activeTab === "Account" && <AccountSettings onSave={() => setNotice("Changes saved successfully.")} onDelete={() => setNotice("Account deletion requires secure account verification.")} />}
          {activeTab === "Profile" && <ProfileSettings onSave={() => setNotice("Profile settings saved successfully.")} />}
          {activeTab === "Notifications" && <NotificationSettings />}
          {activeTab === "Security" && <SecuritySettings onSave={() => navigate("/forgot-password")} onRevoke={() => void revokeAllSessions()} />}
          {activeTab === "Payment & Billing" && <BillingSettings onNotice={setNotice} />}
          {activeTab === "Preferences" && <><PreferenceSettings /><PresencePreferences /></>}
          {activeTab === "Help & Support" && <SupportSettings onNotice={setNotice} />}
        </main>
      </div>
    </div>
  );
}

function getSubtitle(tab: SettingsTab) {
  switch (tab) {
    case "Account": return "Manage your personal information and contact details.";
    case "Profile": return "Customize how other learners see you on Allnova.";
    case "Notifications": return "Choose what you want to be notified about.";
    case "Security": return "Keep your account safe and secure.";
    case "Payment & Billing": return "Manage your plan, payment methods, and history.";
    case "Preferences": return "Set your appearance, language, and learning reminders.";
    case "Help & Support": return "Find answers and get help from the Allnova team.";
  }
}

function SettingsCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 ${className}`}>{children}</section>;
}

function SaveButton({ children = "Save changes" }: { children?: ReactNode }) {
  return <button type="submit" className="mt-4 rounded-lg bg-[#7800B3] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#610895]">{children}</button>;
}

function AccountSettings({ onSave, onDelete }: { onSave: () => void; onDelete: () => void }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  return (
    <div className="space-y-4">
      <SettingsCard>
        <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-gray-400">Basic info</p>
        <form onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); onSave(); }}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" defaultValue="Adeyemo Aduke" />
            <Field label="Email address" type="email" defaultValue="adeyemoaduke@gmail.com" />
            <Field label="Phone number" type="tel" defaultValue="+234 903 857 4736" />
          </div>
          <SaveButton />
        </form>
      </SettingsCard>
      <SettingsCard className="border-rose-200 bg-rose-50">
        <h3 className="font-semibold text-rose-800">Danger zone</h3>
        <p className="mt-2 text-sm leading-5 text-gray-600">Permanently delete your account and all associated data. This action cannot be undone.</p>
        {confirmDelete ? (
          <div className="mt-4 rounded-lg border border-rose-200 bg-white p-3">
            <p className="text-sm font-semibold text-gray-800">Confirm account deletion?</p>
            <p className="mt-1 text-xs text-gray-500">This demo cannot delete accounts. Secure verification is required.</p>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={onDelete} className="rounded-md bg-rose-600 px-3 py-2 text-xs font-semibold text-white">Continue</button>
              <button type="button" onClick={() => setConfirmDelete(false)} className="rounded-md border border-gray-200 px-3 py-2 text-xs">Cancel</button>
            </div>
          </div>
        ) : <button type="button" onClick={() => setConfirmDelete(true)} className="mt-4 rounded-lg border border-rose-300 bg-white px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100">Delete account</button>}
      </SettingsCard>
    </div>
  );
}

function ProfileSettings({ onSave }: { onSave: () => void }) {
  return (
    <SettingsCard>
      <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-gray-400">Profile information</p>
      <form onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); onSave(); }} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Display name" defaultValue="Adeyemo Aduke" />
          <Field label="Location" defaultValue="Lagos, Nigeria" />
          <Field label="Role" defaultValue="Frontend Developer" />
          <Field label="Portfolio link" type="url" defaultValue="https://example.com" />
          <Field label="GitHub" defaultValue="github.com/adeyemo" />
          <Field label="LinkedIn" defaultValue="linkedin.com/in/adeyemo" />
        </div>
        <label className="block text-sm font-medium text-gray-700">About you<textarea defaultValue="Aspiring frontend developer focused on accessible, user-friendly products." rows={4} className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[#7800B3]" /></label>
        <SaveButton />
      </form>
    </SettingsCard>
  );
}

function NotificationSettings() {
  const [preferences, setPreferences] = useState({
    "Course updates": true,
    "Internship opportunities": true,
    "Application status updates": true,
    "Payment reminders": false,
    "Marketing emails": false,
  });
  return (
    <SettingsCard>
      {Object.entries(preferences).map(([label, enabled], index) => (
        <div key={label} className={`flex items-center justify-between gap-5 py-4 ${index < Object.keys(preferences).length - 1 ? "border-b border-gray-100" : ""}`}>
          <div>
            <h3 className="text-sm font-medium text-gray-800">{label}</h3>
            <p className="mt-1 text-xs text-gray-500">{notificationDescription(label)}</p>
          </div>
          <Toggle label={label} checked={enabled} onChange={(checked) => setPreferences((current) => ({ ...current, [label]: checked }))} />
        </div>
      ))}
    </SettingsCard>
  );
}

function notificationDescription(label: string) {
  if (label === "Course updates") return "New lessons, materials, and curriculum changes.";
  if (label === "Internship opportunities") return "Matching roles based on your skills.";
  if (label === "Application status updates") return "Track your application progress in real time.";
  if (label === "Payment reminders") return "Upcoming and outstanding balance alerts.";
  return "Promotions, tips, and platform news.";
}

function SecuritySettings({ onSave, onRevoke }: { onSave: () => void; onRevoke: () => void }) {
  const [twoFactor, setTwoFactor] = useState(true);
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    const confirmation = String(formData.get("confirmation") ?? "");
    if (password !== confirmation) {
      setPasswordError("New password and confirmation must match.");
      return;
    }
    if (password.length < 8) {
      setPasswordError("Use at least 8 characters for your new password.");
      return;
    }
    setPasswordError("");
    onSave();
    event.currentTarget.reset();
  }

  return (
    <div className="space-y-4">
      <SettingsCard>
        <form onSubmit={submitPassword}>
          <div className="flex items-center justify-between"><p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Change password</p><button type="button" onClick={() => setShowPasswords((show) => !show)} className="inline-flex items-center gap-1 text-xs text-gray-500">{showPasswords ? <EyeOff size={14} /> : <Eye size={14} />} {showPasswords ? "Hide" : "Show"}</button></div>
          <label className="mt-4 block text-sm text-gray-600">Current password<input name="current" required type={showPasswords ? "text" : "password"} autoComplete="current-password" className="mt-1.5 h-10 w-full rounded-lg border border-gray-200 px-3 outline-none focus:border-[#7800B3]" /></label>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-sm text-gray-600">New password<input name="password" required minLength={8} type={showPasswords ? "text" : "password"} autoComplete="new-password" className="mt-1.5 h-10 w-full rounded-lg border border-gray-200 px-3 outline-none focus:border-[#7800B3]" /></label>
            <label className="text-sm text-gray-600">Confirm password<input name="confirmation" required minLength={8} type={showPasswords ? "text" : "password"} autoComplete="new-password" className="mt-1.5 h-10 w-full rounded-lg border border-gray-200 px-3 outline-none focus:border-[#7800B3]" /></label>
          </div>
          {passwordError && <p role="alert" className="mt-3 text-sm text-rose-700">{passwordError}</p>}
          <SaveButton>Change password</SaveButton>
        </form>
      </SettingsCard>
      <SettingsCard>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">Access</p>
        <div className="flex items-center justify-between gap-4 border-b border-gray-100 py-4">
          <div><h3 className="text-sm font-medium text-gray-800">Two-factor authentication</h3><p className="mt-1 text-xs text-gray-500">Add an extra layer of security to your account.</p></div>
          <Toggle label="Two-factor authentication" checked={twoFactor} onChange={setTwoFactor} />
        </div>
        <div className="border-b border-gray-100 py-4"><h3 className="text-sm font-medium text-gray-800">Active sessions</h3><p className="mt-1 text-xs text-gray-500">3 devices currently logged in</p></div>
        <div className="flex items-center justify-between gap-4 pt-4">
          <div><h3 className="text-sm font-medium text-gray-800">Log out from all devices</h3><p className="mt-1 text-xs text-gray-500">Revoke all active sessions immediately.</p></div>
          <button type="button" onClick={onRevoke} className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100">Log out all</button>
        </div>
      </SettingsCard>
    </div>
  );
}

function BillingSettings({ onNotice }: { onNotice: (message: string) => void }) {
  const [hasCard, setHasCard] = useState(false);
  const [addCardOpen, setAddCardOpen] = useState(false);
  const [cardNumber, setCardNumber] = useState("");

  function addCard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasCard(true);
    setAddCardOpen(false);
    onNotice("Payment method saved in this preview. Connect a payment provider to process payments.");
    setCardNumber("");
  }

  return (
    <>
      <div className="space-y-4">
        <section className="rounded-2xl border border-gray-200 bg-[#16051f] p-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-wide text-white/70">Outstanding balance · 50% plan</p>
          <p className="mt-2 text-2xl font-bold">₦60,000</p>
          <p className="mt-2 text-sm text-white/70">Second instalment due — pay anytime to clear your balance.</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full w-1/2 rounded-full bg-[#a855f7]" /></div>
          <div className="mt-2 flex justify-between text-xs text-white/70"><span>₦60,000 paid</span><span>₦60,000 remaining</span></div>
        </section>
        <p className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-xs leading-5 text-orange-800">You can continue learning even if you haven’t completed full payment. Flexible plans keep you moving forward.</p>
        <SettingsCard>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400">Payment method</h3>
          {hasCard ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 p-3">
              <div className="flex items-center gap-3"><WalletCards size={21} className="text-gray-600" /><div><p className="text-sm font-medium text-gray-800">Card ending {cardNumber.slice(-4) || "2424"}</p><p className="text-xs text-gray-500">Saved for this session only</p></div></div>
              <button type="button" onClick={() => setHasCard(false)} className="rounded-md border border-gray-200 px-3 py-2 text-xs text-gray-600 hover:border-rose-200 hover:text-rose-700"><Trash2 size={13} className="mr-1 inline" />Remove</button>
            </div>
          ) : (
            <div className="mt-4 rounded-lg border border-dashed border-gray-200 p-5 text-center">
              <WalletCards size={28} className="mx-auto text-gray-400" />
              <p className="mt-2 text-sm font-semibold text-gray-800">No payment method added</p>
              <p className="mt-1 text-sm text-gray-500">Add a card to manage your plan payments and keep learning without interruptions.</p>
            </div>
          )}
          <button type="button" onClick={() => setAddCardOpen(true)} className="mt-3 inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"><Plus size={15} />Add new card</button>
        </SettingsCard>
        <SettingsCard>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400">Billing history</h3>
          {hasCard ? (
            <div className="mt-3 divide-y divide-gray-100">
              {[["First instalment — 50% plan", "Jan 15, 2025", "Paid"], ["Second instalment — 50% plan", "Due · Apr 30, 2025", "Pending"]].map(([title, date, status]) => <div key={title} className="flex flex-wrap items-center justify-between gap-2 py-4"><div><p className="text-sm font-medium text-gray-800">{title}</p><p className="mt-1 text-xs text-gray-500">{date}</p></div><div className="flex items-center gap-3 text-sm text-gray-600">₦60,000<span className={`rounded-full px-2 py-1 text-xs ${status === "Paid" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{status}</span></div></div>)}
            </div>
          ) : <div className="py-6 text-center"><CreditCard size={24} className="mx-auto text-gray-300" /><p className="mt-2 text-sm text-gray-500">No billing history yet.</p></div>}
        </SettingsCard>
      </div>
      {addCardOpen && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-950/45 p-4"><section role="dialog" aria-modal="true" aria-labelledby="add-card-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><div className="flex justify-between"><div><h3 id="add-card-title" className="text-lg font-bold text-gray-900">Add a payment method</h3><p className="mt-1 text-sm text-gray-500">Card details are only saved in this preview.</p></div><button type="button" onClick={() => setAddCardOpen(false)} aria-label="Close dialog"><X size={18} /></button></div><form onSubmit={addCard} className="mt-5 space-y-3"><label className="block text-sm text-gray-700">Card number<input required minLength={12} maxLength={19} value={cardNumber} onChange={(event) => setCardNumber(event.target.value.replace(/\D/g, ""))} placeholder="1234 5678 9012 3456" className="mt-1.5 h-11 w-full rounded-lg border border-gray-200 px-3 outline-none focus:border-[#7800B3]" /></label><div className="grid grid-cols-2 gap-3"><Field label="Expiry date" placeholder="MM/YY" required /><Field label="Security code" placeholder="CVC" required /></div><button type="submit" className="mt-3 w-full rounded-lg bg-[#7800B3] py-3 text-sm font-semibold text-white hover:bg-[#610895]">Save payment method</button><p className="text-center text-xs text-gray-500">A secure payment provider is required for real card processing.</p></form></section></div>}
    </>
  );
}

function PreferenceSettings() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [reminders, setReminders] = useState(true);
  const [language, setLanguage] = useState("English (US)");
  return (
    <div className="space-y-4">
      <SettingsCard>
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">Appearance</p>
        <div className="grid grid-cols-2 gap-3">
          {(["light", "dark"] as const).map((value) => (
            <button key={value} type="button" aria-pressed={theme === value} onClick={() => setTheme(value)} className={`rounded-xl border p-3 text-left transition ${theme === value ? "border-violet-200 bg-violet-100" : "border-gray-200 hover:border-violet-200"}`}>
              <span className={`block h-9 rounded-lg ${value === "light" ? "bg-[#fbf7ff]" : "bg-[#16051f]"}`} />
              <span className="mt-2 block text-center text-sm font-medium capitalize text-gray-800">{value}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-gray-500">Theme preference is a local preview; complete app-wide theming will follow.</p>
      </SettingsCard>
      <SettingsCard>
        <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-gray-400">Language & learning</p>
        <label className="block max-w-sm text-sm font-medium text-gray-700">Language
          <select value={language} onChange={(event) => setLanguage(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-[#7800B3]">
            <option>English (US)</option><option>English (UK)</option>
          </select>
        </label>
        <div className="mt-5 flex items-center justify-between gap-4 border-t border-gray-100 pt-4">
          <div><h3 className="text-sm font-medium text-gray-800">Learning reminders</h3><p className="mt-1 text-xs text-gray-500">Daily nudges to keep your streak going.</p></div>
          <Toggle label="Learning reminders" checked={reminders} onChange={setReminders} />
        </div>
      </SettingsCard>
    </div>
  );
}

function SupportSettings({ onNotice }: { onNotice: (message: string) => void }) {
  const options = [
    [CreditCard, "Contact support", "Get help from our team within 24 hours."],
    [CircleHelp, "FAQ", "Quick answers to common questions."],
    [LockKeyhole, "Report a problem", "Flag a bug or unexpected experience."],
  ] as const;
  return <div className="space-y-2">{options.map(([Icon, title, description]) => <button key={title} type="button" onClick={() => onNotice(`${title}: support requests will be available when the help service is connected.`)} className="flex w-full items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 text-left hover:border-violet-200 hover:bg-violet-50/40"><Icon size={20} className="text-[#7800B3]" /><span><span className="block text-sm font-semibold text-gray-900">{title}</span><span className="mt-0.5 block text-xs text-gray-500">{description}</span></span><span className="ml-auto text-gray-400">→</span></button>)}</div>;
}

function Field({
  label,
  defaultValue,
  placeholder,
  type = "text",
  required = false,
}: {
  label: string;
  defaultValue?: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return <label className="block text-sm font-medium text-gray-700">{label}<input type={type} defaultValue={defaultValue} placeholder={placeholder} required={required} className="mt-1.5 h-10 w-full rounded-lg border border-gray-200 px-3 text-sm font-normal text-gray-800 outline-none transition focus:border-[#7800B3] focus:ring-2 focus:ring-[#7800B3]/10" /></label>;
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={`relative inline-flex h-7 w-12 flex-shrink-0 items-center rounded-full transition ${checked ? "bg-[#7800B3]" : "bg-gray-300"}`}><span className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${checked ? "translate-x-6" : "translate-x-1"}`} /></button>;
}
