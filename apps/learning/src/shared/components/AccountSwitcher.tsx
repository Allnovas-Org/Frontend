import { authApi } from "../api/auth";
import { apiRequest } from "../api/client";
import { useAuthSession } from "../hooks/useAuthSession";

import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import {
  BriefcaseBusiness, Building2, GraduationCap,
  Presentation, CheckCircle2, RefreshCw, X, PlusCircle
} from "lucide-react";
import "./workspace-switcher.css";

type Role = "Freelancer" | "Client" | "student" | "tutor";
type Membership = {
  roles: Record<Role, { status: string }>;
};

const groups = [
  {
    title: "Allnova Freelance",
    roles: [
      { role: "Freelancer", name: "Freelancer",
        description: "Find work and grow your career",
        Icon: BriefcaseBusiness },
      { role: "Client", name: "Client",
        description: "Hire talent and manage projects",
        Icon: Building2 },
    ],
  },
  {
    title: "Allnova Learning",
    roles: [
      { role: "student", name: "Student",
        description: "Learn and build your skills",
        Icon: GraduationCap },
      { role: "tutor", name: "Tutor",
        description: "Teach and inspire learners",
        Icon: Presentation },
    ],
  },
] as const;

export default function AccountSwitcher() {
  const { session } = useAuthSession();
    const currentRole = session?.profile.role;
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"switch" | "add">("switch");
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    if (!dialog.open) dialog.showModal();

    const protectModal = (event: Event) => {
      if (event.target instanceof Node &&
          dialog.contains(event.target)) {
        event.stopPropagation();
      }
    };

    const protectedEvents = [
      "mousedown", "mouseup", "touchstart", "touchend"
    ];

    protectedEvents.forEach(type =>
      dialog.addEventListener(type, protectModal)
    );

    return () => {
      protectedEvents.forEach(type =>
        dialog.removeEventListener(type, protectModal)
      );
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);
  const [membership, setMembership] = useState<Membership | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [selected, setSelected] = useState<Role | null>(null);

  useEffect(() => {
    let active = true;
    setMembership(null);
    setError("");

    apiRequest<Membership>("/api/v1/learning/platforms/", {
      includeCookies: true
    })
      .then(data => {
        if (active) setMembership(data);
      })
      .catch(() => {
        if (active) setError("Unable to load your workspaces.");
      });

    return () => { active = false; };
  }, [session?.profile, currentRole, retry]);

  async function select(role: Role) {
    if (!membership || busy || role === currentRole) return;

    setBusy(true);
    setError("");

    try {

      if (role === "Freelancer" || role === "Client") {
        const csrfToken = await authApi.csrfToken();
        const data = await apiRequest<{code: string; proof: string}>("/api/v1/learning/session/workspace-transfer/start/", {
          method: "POST", includeCookies: true, csrfToken, body: {
            role,
            activate: membership.roles[role].status === "not_registered"
          }
        });
        window.location.assign("https://allnovas.com/#workspace-transfer=" + encodeURIComponent(data.code) +
          "&proof=" + encodeURIComponent(data.proof));
        return;
      }

      await authApi.switchRole(
        role,
        membership.roles[role].status === "not_registered"
      );

      window.location.assign(
        role === "student" ? "/dashboard" : "/tutor/dashboard"
      );

    } catch (failure) {
      setError(
        (failure as { message?: string })?.message ||
        "Unable to switch workspace. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  const availableGroups = groups.map(group => ({
    ...group,
    roles: group.roles.filter(({ role }) =>
      membership?.roles[role]?.status === "active" ||
      role === currentRole
    ),
  })).filter(group => group.roles.length > 0);

  const availableCount = availableGroups.reduce(
    (count, group) => count + group.roles.length, 0
  );

  const registrationGroups = groups.map(group => ({
    ...group,
    roles: group.roles.filter(({ role }) =>
      role !== currentRole &&
      ["not_registered", "onboarding_required"].includes(
        membership?.roles[role]?.status || ""
      )
    ),
  })).filter(group => group.roles.length > 0);

  const visibleGroups = mode === "switch"
    ? availableGroups : registrationGroups;

  if (!membership) return null;
  if (availableCount < 2 && !registrationGroups.length) return null;

  return (
    <div className="nova-workspace-switcher nova-menu-workspaces">
      <div className="nova-menu-label">Workspaces</div>
      {availableCount >= 2 && (
        <button type="button"
          className="nws-trigger"
          aria-expanded={open && mode === "switch"}
          onClick={() => {
            setMode("switch");
            setSelected(null);
            setError("");
            setOpen(true);
          }}>
          <RefreshCw size={17} />
          <span className="nova-action-copy">
            <strong>Switch accounts</strong>
            <small>Manage existing workspaces</small>
          </span>
        </button>
      )}

      {registrationGroups.length > 0 && (
        <button type="button"
          className="nws-trigger"
          aria-expanded={open && mode === "add"}
          onClick={() => {
            setMode("add");
            setSelected(null);
            setError("");
            setOpen(true);
          }}>
          <PlusCircle size={17} />
          <span className="nova-action-copy">
            <strong>Add workspace</strong>
            <small>Explore more opportunities</small>
          </span>
        </button>
      )}

      {open && createPortal(
        <dialog
          ref={dialogRef}
          className="nws-dialog"
          aria-label="Switch Allnova account"
          onCancel={(event) => {
            event.preventDefault();
            if (!busy) setOpen(false);
          }}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            if (event.target === event.currentTarget && !busy) {
              setOpen(false);
            }
          }}
        >
          <div className="nova-workspace-switcher">
            <section className="nws-panel"
              aria-label="Choose your Allnova workspace">
          <div className="nws-heading">
            <div>
              <strong>{mode === "switch" ? "Switch account" : "Add workspace"}</strong>
              <small>{mode === "switch"
          ? "Choose your existing workspace."
          : "Unlock more opportunities with your Allnova account."}</small>
            </div>
            <button type="button"
              className="nws-close"
              aria-label="Close workspace selector"
              disabled={busy}
              onClick={() => setOpen(false)}>
              <X size={16} />
            </button>
          </div>

          {!membership && !error && (
            <p role="status" className="nws-message">
              Loading your workspaces...
            </p>
          )}

          {membership && visibleGroups.map(group => (
            <div className="nws-group" key={group.title}>
              <h4>{group.title}</h4>
              {group.roles.map(({ role, name, description, Icon }) => {
                const current = currentRole === role;
                const status = membership.roles[role]?.status;
                return (
                  <button type="button"
                    key={role}
                    disabled={busy || current || !status}
                    className={"nws-role" + (current ? " nws-current" : "")}
                    onClick={() => {
                      if (status === "active" || status === "onboarding_required") {
                        void select(role);
                      } else if (status === "not_registered") {
                        setSelected(role);
                      }
                    }}>
                    <span className="nws-icon"><Icon size={20} /></span>
                    <span className="nws-description">
                      <strong>{name}</strong>
                      <small>{description}</small>
                    </span>
                    <span className="nws-status">
                      {current ? <CheckCircle2 size={18} /> :
                        status === "active" ? "Switch" :
                        status === "onboarding_required" ? "Continue" :
                        "Set up"}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}

          {selected && (
            <div className="nws-confirm">
              <strong>
                Set up your {selected === "student" ? "Student" : selected === "tutor" ? "Tutor" : selected} workspace
              </strong>
              <p>Your existing profiles and data will remain unchanged.</p>
              <button type="button"
                disabled={busy}
                className="nws-primary"
                onClick={() => void select(selected)}>
                Continue registration
              </button>
              <button type="button"
                disabled={busy}
                className="nws-cancel"
                onClick={() => setSelected(null)}>
                Cancel
              </button>
            </div>
          )}

          {busy && <p role="status" className="nws-message">
            Preparing your workspace...
          </p>}

          {error && (
            <div role="alert" className="nws-error">
              {error}
              <button type="button"
                onClick={() => setRetry(value => value + 1)}>
                Try again
              </button>
            </div>
          )}
          <div className="nws-footer">
            One identity. Connected workspaces.
          </div>
            </section>
          </div>
        </dialog>,
        document.body
      )}
    </div>
  );
}
