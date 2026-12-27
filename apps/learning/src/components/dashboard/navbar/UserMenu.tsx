import AccountSwitcher from "../../../shared/components/AccountSwitcher";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, UserRound, Settings, LogOut } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { NotificationCenter } from "../../../shared/components/NotificationCenter";
import "./student-account-menu.css";

interface UserMenuProps {
  userName: string;
  avatarUrl?: string;
}

export function UserMenu({ userName, avatarUrl }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();

  const initials = userName.trim().split(/\s+/)
    .slice(0, 2)
    .map(name => name.charAt(0).toUpperCase())
    .join("") || "S";

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!open) return;

    const outside = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", keyboard);

    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", keyboard);
    };
  }, [open]);

  return (
    <div className="flex items-center gap-2">
      <NotificationCenter />

      <div ref={menuRef} className="sam-container">
        <button
          ref={triggerRef}
          type="button"
          aria-label="Student account menu"
          aria-expanded={open}
          aria-controls="student-account-menu"
          onClick={() => setOpen(value => !value)}
          className="sam-trigger"
        >
          <span className="sam-avatar">
            {avatarUrl ? (
              <img src={avatarUrl} alt="" />
            ) : initials}
          </span>

          <span className="sam-identity">
            <strong>{userName}</strong>
            <small>Student account</small>
          </span>

          <ChevronDown
            size={15}
            className={open ? "sam-chevron sam-open" : "sam-chevron"}
          />
        </button>

        {open && (
          <nav
            id="student-account-menu"
            aria-label="Student account navigation"
            className="sam-menu nova-premium-menu"
          >
            <div className="nova-menu-identity nova-learning-identity">
              <span className="nova-identity-avatar">
                {avatarUrl ? <img src={avatarUrl} alt="" /> : initials}
              </span>
              <div className="nova-identity-copy">
                <strong>{userName}</strong>
                <small className="nova-identity-caption">Personal account</small>
                <span className="nova-current-workspace">
                  <span className="nova-online-dot" />
                  Allnova Student
                </span>
              </div>
            </div>

            <div className="nova-menu-label">My account</div>
            <Link className="nova-menu-item" to="/dashboard/profile" onClick={() => setOpen(false)}>
              <UserRound size={18} /> My profile
            </Link>

            <Link className="nova-menu-item" to="/dashboard/settings" onClick={() => setOpen(false)}>
              <Settings size={18} /> Account settings
            </Link>

            <AccountSwitcher />

            <Link className="nova-menu-item nova-signout-link" to="/logout" onClick={() => setOpen(false)}>
              <LogOut size={18} /> Sign out
            </Link>
          </nav>
        )}
      </div>
    </div>
  );
}
