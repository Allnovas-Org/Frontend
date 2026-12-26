import { useState } from "react";
import { authApi } from "../api/auth";
import { ApiError } from "../api/client";
import { useAuthSession } from "../hooks/useAuthSession";

export default function AccountSwitcher() {
  const { session } = useAuthSession();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function select(role: "student" | "tutor") {
    if (busy || role === session?.profile.role) return;

    setBusy(true);
    setError("");

    try {
      try {
        await authApi.switchRole(role);
      } catch (failure) {
        if (!(failure instanceof ApiError) || failure.status !== 409) {
          throw failure;
        }

        if (!window.confirm(
          `Set up your ${role} account? Your existing Learning profile will remain unchanged.`
        )) return;

        await authApi.switchRole(role, true);
      }

      window.location.assign(
        role === "student" ? "/dashboard" : "/tutor"
      );
    } catch {
      setError("Unable to switch accounts. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="px-3 py-2">
      <button type="button"
        aria-expanded={open}
        onClick={() => setOpen(value => !value)}
        className="flex w-full items-center justify-between py-2 text-sm font-medium">
        Switch Accounts
        <span>{open ? "−" : "+"}</span>
      </button>

      {open && (
        <div className="space-y-2 rounded-xl border border-purple-100 bg-purple-50/40 p-3">
          <p className="text-[10px] font-semibold tracking-wider text-slate-500">
            ALLNOVA LEARNING
          </p>

          {(["student", "tutor"] as const).map(role => (
            <button key={role} type="button"
              disabled={busy || role === session?.profile.role}
              onClick={() => void select(role)}
              className="flex w-full items-center justify-between rounded-lg bg-white px-3 py-2 text-left text-sm capitalize disabled:opacity-60">
              {role}
              <span className="text-xs text-purple-700">
                {role === session?.profile.role ? "Current" : "Switch"}
              </span>
            </button>
          ))}

          <p className="pt-2 text-[10px] font-semibold tracking-wider text-slate-500">
            ALLNOVA FREELANCE
          </p>

          <a href="https://allnovas.com/"
            className="block rounded-lg bg-white px-3 py-2 text-sm text-purple-700">
            Freelancer / Client ↗
          </a>

          {busy && <p role="status" className="text-xs">Switching account...</p>}
          {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
        </div>
      )}
    </div>
  );
}
