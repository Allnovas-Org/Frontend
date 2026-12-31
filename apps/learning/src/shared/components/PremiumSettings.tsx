import { AllnovaMinimalArrow as ArrowUpRight, AllnovaMinimalArrow as ChevronRight } from "../../../../../shared/ui/AllnovaArrows";
import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import { LearningSupport } from "./LearningSupport";
import { AppearanceSettings } from "./AppearanceSettings";
import { Palette } from "lucide-react";
import {
  useEffect,
  useState,
  type ReactNode,
  type FormEvent,
} from "react";

import { UserRound, Bell, ShieldCheck, CreditCard, SlidersHorizontal, CircleHelp, ContactRound, CheckCircle2, LoaderCircle, LockKeyhole, Globe2 } from "lucide-react";

import {
  Link, useNavigate, useSearchParams,
} from "react-router-dom";

import { useAuthSession } from "../hooks/useAuthSession";
import { useSessionRole } from "../hooks/useSessionRole";
import { PresencePreferences } from "./PresencePreferences";

import {
  learningSettingsApi,
  type AccountSettings,
  type PersonalSettings,
  type SecuritySettings,
} from "../api/learningSettings";

import {
  tutorFinancesApi,
  type WithdrawalSummary,
} from "../api/tutorFinances";

import "./premium-settings.css";

type Role = "student" | "tutor";

const sections = [
  { id: "account", title: "Account", icon: UserRound,
    description: "Manage your account and contact information." },
  { id: "profile", title: "Profile", icon: ContactRound,
    description: "Manage your professional learning identity." },
  { id: "notifications", title: "Notifications", icon: Bell,
    description: "Choose which activity appears in your notifications." },
  { id: "security", title: "Security", icon: ShieldCheck,
    description: "Protect your account and manage your sessions." },
  { id: "billing", title: "Payment & Billing", icon: CreditCard,
    description: "Manage your learning finances." },
  { id: "preferences", title: "Preferences", icon: SlidersHorizontal,
    description: "Personalize your Allnova experience." },
  { id: "appearance", title: "Appearance", icon: Palette,
    description: "Choose how your Allnova workspace looks." },
  { id: "support", title: "Help & Support", icon: CircleHelp,
    description: "Find answers and get assistance." },
];

type NotificationKey =
  | "course_notifications"
  | "message_notifications"
  | "community_notifications"
  | "internship_notifications"
  | "mentorship_notifications"
  | "review_notifications";

const notifications: {
  key: NotificationKey;
  title: string;
  description: string;
  role?: Role;
}[] = [
  { key: "course_notifications", title: "Learning activity",
    description: "Course enrollments and certificate notifications." },
  { key: "message_notifications", title: "Private messages",
    description: "Notifications when you receive new messages." },
  { key: "community_notifications", title: "Community activity",
    description: "Likes, comments, replies, followers and event registrations." },
  { key: "internship_notifications", title: "Internship applications",
    description: "Updates about your internship application status.",
    role: "student" },
  { key: "mentorship_notifications", title: "Mentorship activity",
    description: "Requests, status updates and workspace activity." },
  { key: "review_notifications", title: "Reviews and responses",
    description: "New course reviews and tutor responses to feedback." },

];

function Panel({
  title, description, children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="aps-panel">
      <h3>{title}</h3>
      {description && <p className="aps-description">{description}</p>}
      <div className="aps-panel-content">{children}</div>
    </section>
  );
}

function Field({
  label, value, onChange, readOnly = false,
}: {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
}) {
  return (
    <label className="aps-field">
      <span>{label}</span>
      <input value={value} readOnly={readOnly}
        onChange={event => onChange?.(event.target.value)} />
    </label>
  );
}

function ActionLink({
  to, children,
}: { to: string; children: ReactNode }) {
  return (
    <Link className="aps-action-link" to={to}>
      {children}<ArrowUpRight size={16} />
    </Link>
  );
}

function Switch({
  checked, disabled, label, onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  label: string;
  onChange: () => void;
}) {
  return (
    <button type="button" role="switch"
      aria-label={label} aria-checked={checked}
      disabled={disabled} onClick={onChange}
      className={`aps-switch ${checked ? "is-on" : ""}`}>
      <span />
    </button>
  );
}

function TutorPayouts() {
  const [data, setData] = useState<WithdrawalSummary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    tutorFinancesApi.withdrawalSummary(controller.signal)
      .then(value => {
        if (!controller.signal.aborted) setData(value);
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setError(error instanceof Error
            ? error.message : "Unable to load payout information.");
        }
      });

    return () => controller.abort();
  }, []);

  function money(amount: number, currency: string) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency", currency,
    }).format(amount / 100);
  }

  return (
    <Panel title="Payout information"
      description="Your current withdrawal availability.">
      {error && <p role="alert" className="aps-error">{error}</p>}
      {!data && !error && <p>Loading payout information...</p>}
      {data && (
        <>
          <div className="aps-balance">
            <span>Withdrawable balance</span>
            <strong>{money(data.withdrawable_minor, data.currency)}</strong>
            <small>{data.environment} environment</small>
          </div>
          <div className="aps-setting-row">
            <span>Minimum withdrawal</span>
            <strong>{money(data.minimum_withdrawal_minor, data.currency)}</strong>
          </div>
          <div className="aps-setting-row">
            <span>Withdrawal fee</span>
            <strong>{data.withdrawal_fee_bps / 100}%</strong>
          </div>
          <p className="aps-description">
            {data.withdrawals_enabled
              ? "Withdrawals are enabled."
              : "Withdrawals are currently unavailable."}
          </p>
        </>
      )}
      <ActionLink to="/tutor/withdrawals">Manage withdrawals</ActionLink>
      <ActionLink to="/tutor/earnings">View earnings</ActionLink>
    </Panel>
  );
}

export function PremiumSettings({
  role, verification,
}: {
  role: Role;
  verification?: ReactNode;
}) {
  const { session } = useAuthSession();

  return <SettingsContent key={session?.profile.id}
    role={role} verification={verification} />;
}

function SettingsContent({
  role, verification,
}: {
  role: Role;
  verification?: ReactNode;
}) {
  const [params, setParams] = useSearchParams();
  const active = sections.find(section =>
    section.id === params.get("tab")) || sections[0];

  const [account, setAccount] = useState<AccountSettings | null>(null);
  const [preferences, setPreferences] = useState<PersonalSettings | null>(null);
  const [security, setSecurity] = useState<SecuritySettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  const { signOutAll } = useAuthSession();
  const { setRegistrationRole } = useSessionRole();
  const navigate = useNavigate();

  const profilePath = role === "tutor"
    ? "/tutor/profile" : "/dashboard/profile";

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    Promise.all([
      learningSettingsApi.account(controller.signal),
      learningSettingsApi.preferences(controller.signal),
      learningSettingsApi.security(controller.signal),
    ]).then(([account, preferences, security]) => {
      if (controller.signal.aborted) return;
      setAccount(account);
      setPreferences(preferences);
      setSecurity(security);
    }).catch(error => {
      if (!controller.signal.aborted) {
        setError(error instanceof Error
          ? error.message : "Unable to load settings.");
      }
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });

    return () => controller.abort();
  }, [retry]);

  async function run(action: () => Promise<void>, message: string) {
    if (busy) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      await action();
      setNotice(message);
    } catch (error) {
      setError(error instanceof Error
        ? error.message : "Unable to complete your request.");
    } finally {
      setBusy(false);
    }
  }

  function saveAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!account) return;

    void run(async () => {
      const updated = await learningSettingsApi.saveAccount({
        country: account.country,
        country_code: account.country_code,
        phone_number: account.phone_number,
      });

      setAccount(updated);
    }, "Account information saved.");
  }

  function savePreferences(values: Partial<PersonalSettings>) {
    void run(async () => {
      setPreferences(await learningSettingsApi.savePreferences(values));
    }, "Your preferences have been saved.");
  }

  function logoutAll() {
    if (!window.confirm(
      "Sign out of all Learning sessions, including this one?"
    )) return;

    void run(async () => {
      await signOutAll();
      setRegistrationRole(null);
      navigate("/signin", { replace: true });
    }, "Learning sessions revoked.");
  }

  return (
    <div className="aps">
      <header className="aps-header">
        <div>
          <span className="aps-eyebrow">YOUR WORKSPACE</span>
          <h1>Settings</h1>
          <p>Make Allnova work the way you want.</p>
        </div>
        <span className="aps-role">
          <ShieldCheck size={16} /> {role} account
        </span>
      </header>

      <div className="aps-layout">
        <nav className="aps-nav" aria-label="Settings sections">
          {sections.map(({ id, title, icon: Icon }) => (
            <button key={id} type="button" disabled={busy}
              aria-current={active.id === id ? "page" : undefined}
              className={active.id === id ? "is-active" : ""}
              onClick={() => {
                setParams({ tab: id });
                setNotice("");
              }}>
              <Icon size={18} />
              <span>{id === "billing" && role === "tutor"
                ? "Payouts" : title}</span>
              <ChevronRight size={15} className="aps-chevron" />
            </button>
          ))}
          <div className="aps-nav-footer">
            <LockKeyhole size={16} />
            Your account. Your preferences.
          </div>
        </nav>

        <div className="aps-main">
          <div className="aps-section-heading">
            <h2>{active.id === "billing" && role === "tutor"
              ? "Payouts" : active.title}</h2>
            <p>{active.description}</p>
          </div>

          {notice && <div role="status" className="aps-success">
            <CheckCircle2 size={18} />{notice}
          </div>}

          {error && <div role="alert" className="aps-error">
            {error}
            <button type="button" disabled={busy}
              onClick={() => setRetry(value => value + 1)}>
              Reload settings
            </button>
          </div>}

          {loading ? (
            <div className="aps-loading" role="status">
              <LoaderCircle size={22} /> Loading your settings...
            </div>
          ) : (
            <>
              {active.id === "account" && account && (
                <>
                  <Panel title="Personal information"
                    description="Your shared Allnova account details.">
                    <form onSubmit={saveAccount}>
                      <fieldset disabled={busy}>
                        <div className="aps-fields">
                          <Field label="First name" value={account.first_name} readOnly />
                          <Field label="Last name" value={account.last_name} readOnly />
                          <Field label="Email address" value={account.email} readOnly />
                          <Field label="Country" value={account.country}
                            onChange={country => setAccount({ ...account, country })} />
                          <Field label="Dialing code" value={account.country_code}
                            onChange={country_code => setAccount({ ...account, country_code })} />
                          <Field label="Phone number" value={account.phone_number}
                            onChange={phone_number => setAccount({ ...account, phone_number })} />
                        </div>
                        <p className="aps-description">
                          Contact changes apply to your shared Allnova account.
                          Manage your public name in your learning profile.
                        </p>
                        <button className="aps-primary" type="submit">
                          {busy ? "Saving..." : "Save changes"}
                        </button>
                      </fieldset>
                    </form>
                  </Panel>
                  {verification}
                </>
              )}

              {active.id === "profile" && (
                <Panel title="Your professional profile"
                  description="Update your photo, biography, skills and professional information from your profile.">
                  <ActionLink to={profilePath}>Manage your profile</ActionLink>
                </Panel>
              )}

              {active.id === "notifications" && preferences && (
                <Panel title="In-app notifications"
                  description="Changes apply to new notifications and are saved to your account.">
                  {notifications.filter(item =>
                    !item.role || item.role === role
                  ).map(item => (
                    <div key={item.key} className="aps-setting-row">
                      <div>
                        <strong>{item.title}</strong>
                        <p>{item.description}</p>
                      </div>
                      <Switch label={item.title} disabled={busy}
                        checked={preferences[item.key]}
                        onChange={() => savePreferences({
                          [item.key]: !preferences[item.key],
                        })} />
                    </div>
                  ))}
                  <p className="aps-description">
                    Essential account and payment alerts are not disabled
                    by these preferences.
                  </p>
                </Panel>
              )}

              {active.id === "security" && (
                <>
                  <Panel title="Password"
                    description="Use the verified password recovery process to update your shared Allnova password.">
                    <ActionLink to="/forgot-password">Reset password securely</ActionLink>
                  </Panel>

                  {security && (
                    <Panel title="Active Learning sessions">
                      <div className="aps-setting-row">
                        <span>Active sessions</span>
                        <strong>{security.active_learning_sessions}</strong>
                      </div>
                      <div className="aps-setting-row">
                        <span>Current session expires</span>
                        <strong>{new Date(
                          security.current_session_expires_at
                        ).toLocaleString()}</strong>
                      </div>
                      <p className="aps-description">
                        Sessions are not necessarily separate physical devices.
                      </p>
                      <button type="button" disabled={busy}
                        className="aps-danger" onClick={logoutAll}>
                        Sign out of all Learning sessions
                      </button>
                    </Panel>
                  )}

                  <Panel title="Two-factor authentication"
                    description="Additional authentication is not yet available for this workspace.">
                    <span className="aps-neutral">Not available</span>
                  </Panel>
                </>
              )}

              {active.id === "billing" && (
                role === "tutor" ? <TutorPayouts /> : (
                  <Panel title="Course payments"
                    description="Manage payments through the secure checkout associated with your courses.">
                    <ActionLink to="/dashboard/course">View your courses</ActionLink>
                    <p className="aps-description">
                      Saved payment cards and consolidated billing history
                      are not available in Settings yet.
                      Card details are never requested here.
                    </p>
                  </Panel>
                )
              )}

              {active.id === "preferences" && preferences && (
                <>
                  <Panel title="Language and region"
                    description="Save your preferred language and time zone.">
                    <div className="aps-fields">
                      <label className="aps-field">
                        <span>Language</span>
                        <AllnovaPremiumSelect disabled={busy}
                          value={preferences.language}
                          onChange={event => savePreferences({
                            language: event.target.value as PersonalSettings["language"],
                          })}>
                          <option value="en-GB">English (UK)</option>
                          <option value="en-US">English (US)</option>
                        </AllnovaPremiumSelect>
                      </label>
                      <label className="aps-field">
                        <span>Time zone</span>
                        <AllnovaPremiumSelect disabled={busy}
                          value={preferences.timezone}
                          onChange={event => savePreferences({
                            timezone: event.target.value,
                          })}>
                          {Array.from(new Set([
                            preferences.timezone,
                            "Africa/Lagos", "Africa/Accra",
                            "Africa/Nairobi", "Africa/Johannesburg",
                            "Europe/London", "Europe/Paris",
                            "America/New_York", "America/Los_Angeles",
                            "Asia/Dubai", "Asia/Kolkata", "UTC",
                          ])).map(zone => (
                            <option key={zone}>{zone}</option>
                          ))}
                        </AllnovaPremiumSelect>
                      </label>
                    </div>
                    <p className="aps-description">
                      Preferences are saved. Full application localization
                      will be introduced separately.
                    </p>
                  </Panel>
                  <Panel title="Activity privacy">
                    <PresencePreferences />
                  </Panel>
                </>
              )}

              {active.id === "appearance" && (
                <Panel title="Display theme"
                  description="Choose a light or dark workspace, or follow your device settings.">
                  <AppearanceSettings />
                </Panel>
              )}

              {active.id === "support" && (
                <>
                  <Panel title="Account assistance">
                    <p className="aps-description">
                      If you cannot access your account, use secure
                      password recovery.
                    </p>
                    <ActionLink to="/forgot-password">Recover account access</ActionLink>
                  </Panel>
                  <LearningSupport />
                </>
              )}
            </>
          )}
        </div>
      </div>
      <footer className="aps-footer">
        <Globe2 size={14} /> Allnova Learning
      </footer>
    </div>
  );
}
