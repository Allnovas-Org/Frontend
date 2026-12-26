import { useEffect, useState } from "react";
import { api } from "../../lib/axios";
import { useAuthStore } from "../../store/useAuthStore";

type Role = "Freelancer" | "Client";
type Membership = {
  roles: Record<string, { status: string }>;
};

export default function AccountSwitcher() {
  const { user, token, fetchUser } = useAuthStore();
  const [membership, setMembership] = useState<Membership | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    let active = true;

    setMembership(null);
    setError("");

    api.get("/auth/platforms/")
      .then(response => {
        if (active) setMembership(response.data);
      })
      .catch(() => {
        if (active) setError("Unable to load your accounts.");
      });

    return () => { active = false; };
  }, [open, token]);

  async function select(role: Role) {
    if (busy || !membership || role === user?.userType) return;

    const status = membership.roles[role]?.status;

    if (status === "not_registered" &&
        !window.confirm(`Set up your ${role} account? Your existing profiles will be preserved.`)) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      const response = await api.post(
        "/auth/platforms/freelance/activate/",
        { role }
      );

      await fetchUser();

      const current = useAuthStore.getState();

      if (current.token !== token || current.user?.userType !== role) {
        throw new Error("Please sign in again to continue.");
      }

      window.location.assign(
        response.data.freelance.status === "onboarding_required"
          ? "/profile-completion"
          : role === "Freelancer" ? "/applicants" : "/clients"
      );
    } catch (failure) {
      setError(
        (failure as { message?: string })?.message ||
        "Unable to switch accounts."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="px-3 py-2">
      <button type="button"
        aria-expanded={open}
        onClick={() => setOpen(value => !value)}
        className="flex w-full items-center justify-between py-2 text-sm font-medium text-gray-700">
        Switch Accounts
        <span>{open ? "−" : "+"}</span>
      </button>

      {open && (
        <div className="space-y-2 rounded-xl border border-purple-100 bg-purple-50/40 p-3">
          <p className="text-[10px] font-semibold tracking-wider text-gray-500">
            ALLNOVA FREELANCE
          </p>

          {(["Freelancer", "Client"] as const).map(role => (
            <button key={role} type="button"
              disabled={busy || !membership || role === user?.userType}
              onClick={() => void select(role)}
              className="flex w-full items-center justify-between rounded-lg bg-white px-3 py-2 text-left text-sm disabled:opacity-60">
              <span>{role}</span>
              <span className="text-xs text-purple-700">
                {role === user?.userType ? "Current"
                  : !membership ? "Loading"
                  : membership.roles[role]?.status === "active"
                    ? "Switch" : "Set up"}
              </span>
            </button>
          ))}

          <p className="pt-2 text-[10px] font-semibold tracking-wider text-gray-500">
            ALLNOVA LEARNING
          </p>

          <a href="https://learn.allnovas.com/"
            className="block rounded-lg bg-white px-3 py-2 text-sm text-purple-700">
            Student / Tutor ↗
          </a>

          {busy && <p role="status" className="text-xs">Switching account...</p>}
          {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
        </div>
      )}
    </div>
  );
}
