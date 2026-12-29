import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { request } from "../data/liveAccount";

type Permission = {
  id: number;
  name: string;
  key: string;
  assigned: boolean;
  effective: boolean;
};

type Result = {
  id: string;
  permissions: Permission[];
};

export default function AdministratorPermissionEditor({
  administratorId,
}: {
  administratorId: string;
}) {
  const [data, setData] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState("");

  const endpoint =
    `/api/v1/admin/security/administrators/${encodeURIComponent(administratorId)}/permissions/`;

  useEffect(() => {
    const controller = new AbortController();

    setData(null);
    setError("");

    request<Result>(endpoint, {
      signal: controller.signal
    }).then(result => {
      if (!controller.signal.aborted) setData(result);
    }).catch(() => {
      if (!controller.signal.aborted)
        setError("Permission management is unavailable for this account.");
    });

    return () => controller.abort();
  }, [endpoint]);

  async function change(permission: Permission) {
    if (busy || !reason.trim()) return;

    const action = permission.assigned ? "revoke" : "grant";

    if (!window.confirm(
      `${action === "grant" ? "Grant" : "Revoke"} ${permission.name}?`
    )) return;

    setBusy(true);
    setError("");

    try {
      setData(await request<Result>(endpoint, {
        method: "POST",
        body: JSON.stringify({
          permission_id: permission.id,
          action,
          reason: reason.trim(),
        }),
      }));
      setReason("");
    } catch {
      setError("Permission change failed. Close and reopen this record before retrying.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-purple-200 p-4">
      <div className="flex items-center gap-2">
        <ShieldCheck size={20} className="text-purple-700" />
        <h3 className="font-semibold">
          Operational permissions
        </h3>
      </div>

      <p className="text-xs opacity-70">
        Manage approved read-only permissions. Superuser status,
        authentication privileges and group memberships cannot be
        changed here.
      </p>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {!data && !error && (
        <p role="status" className="text-sm opacity-60">
          Loading available permissions...
        </p>
      )}

      {data && (
        <label className="block space-y-2">
          <span className="text-sm font-medium">
            Reason for permission change
          </span>
          <textarea
            value={reason}
            onChange={event => setReason(event.target.value)}
            disabled={busy}
            maxLength={1000}
            rows={3}
            placeholder="Explain why this permission is being changed"
            className="w-full rounded-lg border bg-transparent p-3 text-sm"
          />
          <span className="text-xs opacity-60">
            Required. This reason is retained in security history.
          </span>
        </label>
      )}

      {data?.permissions.map(permission => (
        <div
          key={permission.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
        >
          <div className="min-w-0">
            <p className="text-sm font-medium">
              {permission.name}
            </p>
            <p className="break-all text-xs opacity-60">
              {permission.key}
            </p>
            <p className="mt-1 text-xs opacity-70">
              {permission.assigned
                ? "Directly assigned"
                : permission.effective
                  ? "Inherited permission"
                  : "Not assigned"}
            </p>
          </div>

          <button
            type="button"
            disabled={busy || !reason.trim()}
            onClick={() => void change(permission)}
            className="rounded-lg border px-3 py-2 text-xs font-medium text-purple-700 disabled:opacity-40"
          >
            {permission.assigned ? "Revoke" : "Grant"}
          </button>
        </div>
      ))}

      <p className="text-xs opacity-60">
        Revoking a direct permission does not remove permissions
        inherited through existing groups.
      </p>
    </section>
  );
}
