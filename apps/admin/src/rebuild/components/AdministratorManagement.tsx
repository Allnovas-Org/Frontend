import AdministratorPermissionEditor from "./AdministratorPermissionEditor";
import SecurityHistory from "./SecurityHistory";
import AccountStatusManagement from "./AccountStatusManagement";
import { useEffect, useState } from "react";
import { request } from "../data/liveAccount";

const base = "/api/v1/admin/security/";

interface Administrator {
  id: string;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  last_login: string | null;
  groups?: string[];
  permissions?: string[];
}

interface Activity {
  id: string;
  ticket_id: string;
  actor_id: string | null;
  action: string;
  previous_value: string;
  new_value: string;
  created_at: string;
}

interface Overview {
  accounts: Record<string, number>;
  administrators: Record<string, number>;
  permission_groups: number;
}

interface Page<T> {
  count: number;
  next: string | null;
  results: T[];
}

const readable = (value: string) =>
  value.replace(/_/g, " ");

function ExistingAdministratorManagement() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [administrators, setAdministrators] =
    useState<Page<Administrator> | null>(null);
  const [activity, setActivity] =
    useState<Page<Activity> | null>(null);
  const [selected, setSelected] =
    useState<Administrator | null>(null);
  const [tab, setTab] =
    useState<"administrators" | "support-activity">("administrators");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    setAdministrators(null);
    setActivity(null);

    const params = new URLSearchParams({
      page: String(page)
    });

    if (tab === "administrators" && search.trim()) {
      params.set("search", search.trim());
    }

    async function load() {
      try {
        const summary = await request<Overview>(
          `${base}overview/`,
          { signal: controller.signal }
        );

        if (controller.signal.aborted) return;

        setOverview(summary);

        if (tab === "administrators") {
          const rows = await request<Page<Administrator>>(
            `${base}${tab}/?${params}`,
            { signal: controller.signal }
          );

          if (!controller.signal.aborted) {
            setAdministrators(rows);
          }
        } else {
          const rows = await request<Page<Activity>>(
            `${base}${tab}/?${params}`,
            { signal: controller.signal }
          );

          if (!controller.signal.aborted) {
            setActivity(rows);
          }
        }
      } catch {
        if (!controller.signal.aborted) {
          setError("Security records unavailable. Superuser access is required.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void load();

    return () => controller.abort();
  }, [tab, search, page, revision]);

  async function openAdministrator(id: string) {
    setBusy(true);
    setSelected(null);
    setError("");

    try {
      setSelected(await request<Administrator>(
        `${base}administrators/${encodeURIComponent(id)}/`
      ));
    } catch {
      setError("Unable to load administrator permissions.");
    } finally {
      setBusy(false);
    }
  }

  const current = tab === "administrators"
    ? administrators
    : activity;

  const control = "rounded-lg border px-3 py-2 text-sm";

  return (
    <section className="my-6 space-y-5 rounded-xl border p-5">
      <AccountStatusManagement />
      <div>
        <h2 className="font-semibold">Administrator & Account Security</h2>
        <p className="mt-1 text-sm opacity-60">
          Live account status, administrator permissions and support activity.
        </p>
      </div>

      {overview && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {[
            ["Active accounts", overview.accounts.active],
            ["Inactive accounts", overview.accounts.inactive],
            ["Pending signups", overview.accounts.pending_signup],
            ["Administrators", overview.administrators.total],
            ["Active superusers", overview.administrators.active_superusers],
            ["Permission groups", overview.permission_groups]
          ].map(([name, value]) => (
            <div key={name} className="rounded-xl border p-4">
              <p className="text-xs opacity-60">{name}</p>
              <p className="mt-2 text-2xl font-semibold">{value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(["administrators", "support-activity"] as const).map(value => (
          <button
            key={value}
            type="button"
            disabled={busy}
            aria-pressed={tab === value}
            onClick={() => {
              setTab(value);
              setPage(1);
              setSelected(null);
            }}
            className={`${control} ${
              tab === value ? "border-purple-600 text-purple-600" : ""
            }`}
          >
            {value === "administrators"
              ? "Administrators"
              : "Support activity"}
          </button>
        ))}

        <button
          type="button"
          disabled={busy}
          className={control}
          onClick={() => setRevision(value => value + 1)}
        >
          Refresh
        </button>
      </div>

      {tab === "administrators" && (
        <input
          className={`${control} w-full bg-transparent`}
          aria-label="Search administrators"
          placeholder="Search administrator name or email"
          maxLength={200}
          disabled={busy}
          value={search}
          onChange={event => {
            setSearch(event.target.value);
            setPage(1);
            setSelected(null);
          }}
        />
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading && <p role="status">Loading security records...</p>}

      {current && (
        <p className="text-xs opacity-60">
          {current.count} records
        </p>
      )}

      {administrators?.results.map(user => (
        <div key={user.id} className="rounded-xl border p-4">
          <div className="flex flex-wrap justify-between gap-3">
            <div className="min-w-0">
              <p className="break-words font-medium">{user.name}</p>
              <p className="break-all text-xs opacity-60">{user.email}</p>
            </div>
            <span className="text-xs">
              {user.is_active ? "Active" : "Inactive"}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {user.is_superuser && (
              <span className="rounded-full bg-purple-100 px-2 py-1 text-purple-800">
                Superuser
              </span>
            )}

            {user.is_staff && (
              <span className="rounded-full border px-2 py-1">
                Staff
              </span>
            )}

            <span className="rounded-full border px-2 py-1">
              Role: {user.role || "Not assigned"}
            </span>
          </div>

          <p className="mt-3 text-xs opacity-60">
            Recorded last login: {user.last_login
              ? new Date(user.last_login).toLocaleString()
              : "Not recorded"}
          </p>

          <button
            type="button"
            disabled={busy}
            className="mt-3 text-sm font-medium text-purple-600"
            onClick={() => void openAdministrator(user.id)}
          >
            View permissions
          </button>
        </div>
      ))}

      {selected && (
        <div className="space-y-4 rounded-xl border border-purple-200 p-4">
          <div className="flex justify-between gap-3">
            <h3 className="font-semibold">{selected.name}</h3>
            <button
              type="button"
              className="text-sm text-purple-600"
              onClick={() => setSelected(null)}
            >
              Close
            </button>
          </div>

          <p className="text-sm">
            {selected.permissions?.length ?? 0} effective Django permissions
          </p>

          <p className="text-sm">
            Groups: {selected.groups?.join(", ") || "None assigned"}
          </p>

          <div className="max-h-72 space-y-1 overflow-y-auto rounded-lg border p-3">
            {selected.permissions?.map(permission => (
              <p key={permission} className="break-all text-xs">
                {permission}
              </p>
            ))}
          </div>

          {selected.is_active && selected.is_staff &&
            !selected.is_superuser &&
            selected.role?.toLowerCase() === "admin" ? (
              <AdministratorPermissionEditor
                key={selected.id}
                administratorId={selected.id}
              />
            ) : (
              <p className="text-xs opacity-60">
                This account is protected from permission changes.
              </p>
            )}
        </div>
      )}

      {activity?.results.map(event => (
        <div key={event.id} className="rounded-lg border p-4 text-sm">
          <p className="font-medium capitalize">
            {readable(event.action)}
          </p>
          <p className="mt-2 break-all text-xs opacity-60">
            Ticket: {event.ticket_id}
          </p>
          <p className="break-all text-xs opacity-60">
            Actor: {event.actor_id || "Not recorded"}
          </p>
          <p className="mt-2 break-all text-xs">
            {event.previous_value || "—"} → {event.new_value || "—"}
          </p>
          <p className="mt-2 text-xs opacity-60">
            {new Date(event.created_at).toLocaleString()}
          </p>
        </div>
      ))}

      {current?.count === 0 && (
        <p className="rounded-lg border border-dashed p-6 text-center text-sm">
          No records found.
        </p>
      )}

      {current && (
        <div className="flex items-center justify-between">
          <button
            type="button"
            className={control}
            disabled={busy || page <= 1}
            onClick={() => {
              setSelected(null);
              setPage(value => value - 1);
            }}
          >
            Previous
          </button>

          <span className="text-sm">Page {page}</span>

          <button
            type="button"
            className={control}
            disabled={busy || !current.next}
            onClick={() => {
              setSelected(null);
              setPage(value => value + 1);
            }}
          >
            Next
          </button>
        </div>
      )}

      <p className="text-xs opacity-60">
        Account status is not online presence.
        Support activity includes customer and administrator actions.
      </p>
    </section>
  );
}


export default function AdministratorManagement() {
  return (
    <div className="space-y-6">
      <ExistingAdministratorManagement />
      <SecurityHistory />
    </div>
  );
}
