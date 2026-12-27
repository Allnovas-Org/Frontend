import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  NavLink,
  Link,
  useLocation,
} from "react-router-dom";

import {
  Bell,
  BriefcaseBusiness,
  CalendarCheck,
  Bookmark,
  MessageCircle,
  UsersRound,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";

import Logo from "../assets/AllNova black 2 (1).png";
import ActivitiesDrawer from "../pages/applicants/ActivitiesDrawer";
import UserDropdown from "../pages/applicants/UserDropdown";

import { useAuthStore } from "../store/useAuthStore";
import { useFreelancerPhoto } from "../hooks/useFreelancerPhoto";
import { useNotificationCount } from "../hooks/useNotifications";

import "./freelance-navigation.css";

const navLinks = [
  {
    name: "Find Jobs",
    path: "/applicants",
    icon: BriefcaseBusiness,
  },
  {
    name: "Work History",
    path: "/applicants/work-history",
    icon: CalendarCheck,
  },
  {
    name: "Saved Jobs",
    path: "/applicants/saved-jobs",
    icon: Bookmark,
  },
  {
    name: "Messages",
    path: "/applicants/messages",
    icon: MessageCircle,
  },
  {
    name: "Community",
    path: "/applicants/community",
    icon: UsersRound,
  },
];

const ApplicantsNavbar: React.FC = () => {
  const currentUser = useAuthStore(state => state.user);
  const unread = useNotificationCount();
  const { pathname } = useLocation();

  const { photo } = useFreelancerPhoto(
    currentUser?.userType === "Freelancer"
      ? currentUser.id
      : undefined
  );

  const initials = [
    currentUser?.firstName?.[0],
    currentUser?.lastName?.[0],
  ].filter(Boolean).join("").toUpperCase() || "?";

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileDropdownOpen, setMobileDropdownOpen] =
    useState(false);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);

  const userBtnRef = useRef<HTMLButtonElement>(null);
  const mobileUserBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
    setMobileDropdownOpen(false);
  }, [pathname]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1101px)");

    const handleResize = () => {
      setMobileOpen(false);
      setDropdownOpen(false);
      setMobileDropdownOpen(false);
    };

    media.addEventListener("change", handleResize);

    return () =>
      media.removeEventListener("change", handleResize);
  }, []);

  useEffect(() => {
    if (isDrawerOpen) {
      setDrawerVisible(true);
    } else {
      const timeout = window.setTimeout(
        () => setDrawerVisible(false),
        300
      );

      return () => window.clearTimeout(timeout);
    }
  }, [isDrawerOpen]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setDropdownOpen(false);
        setMobileDropdownOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () =>
      document.removeEventListener("keydown", handleEscape);
  }, []);

  const renderAvatar = () => photo ? (
    <img
      src={photo}
      alt=""
      className="nova-freelance-avatar"
    />
  ) : (
    <span className="nova-freelance-avatar">
      {initials}
    </span>
  );

  const renderNotification = () => (
    <button
      type="button"
      className="nova-freelance-notification"
      aria-label={
        unread.data
          ? `Open activities, ${unread.data} unread`
          : "Open activities"
      }
      onClick={() => {
        setDropdownOpen(false);
        setMobileDropdownOpen(false);
        setMobileOpen(false);
        setIsDrawerOpen(true);
      }}
    >
      <Bell size={19} strokeWidth={1.8}/>

      {Boolean(unread.data) && (
        <span className="nova-freelance-count">
          {unread.data}
        </span>
      )}
    </button>
  );

  const renderAccount = (mobile = false) => {
    const open = mobile
      ? mobileDropdownOpen
      : dropdownOpen;

    const setOpen = mobile
      ? setMobileDropdownOpen
      : setDropdownOpen;

    const anchor = mobile
      ? mobileUserBtnRef
      : userBtnRef;

    return (
      <div className="nova-freelance-account">
        <button
          type="button"
          ref={anchor}
          aria-label="Open user menu"
          aria-expanded={open}
          className="nova-freelance-profile"
          onClick={() => {
            setMobileOpen(false);
            setOpen(value => !value);
          }}
        >
          {renderAvatar()}

          <ChevronDown
            size={14}
            strokeWidth={1.8}
            className="nova-freelance-chevron"
          />
        </button>

        <UserDropdown
          open={open}
          anchorRef={anchor}
          onClose={() => setOpen(false)}
          avatarSrc={photo}
          avatarFallback={initials}
        />
      </div>
    );
  };

  return (
    <header
      data-messaging-navbar
      className="nova-freelance-navbar nova-applicant-navbar"
    >
      <nav
        className="nova-freelance-desktop"
        aria-label="Freelancer navigation"
      >
        <Link
          to="/applicants"
          className="nova-freelance-brand"
        >
          <img src={Logo} alt="Allnova"/>
        </Link>

        <ul className="nova-freelance-links">
          {navLinks.map(({ name, path, icon: Icon }) => (
            <li key={path}>
              <NavLink
                to={path}
                end={path === "/applicants"}
                className={({ isActive }) =>
                  `nova-freelance-link ${isActive ? "is-active" : ""}`
                }
              >
                <Icon aria-hidden="true"/>
                <span>{name}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="nova-freelance-actions">
          {renderNotification()}
          {renderAccount()}
        </div>
      </nav>

      <nav
        className="nova-freelance-mobile"
        aria-label="Mobile freelancer navigation"
      >
        <button
          type="button"
          className="nova-freelance-menu-button"
          aria-label={
            mobileOpen ? "Close menu" : "Open menu"
          }
          aria-expanded={mobileOpen}
          aria-controls="nova-freelance-mobile-menu"
          onClick={() => {
            setMobileDropdownOpen(false);
            setMobileOpen(value => !value);
          }}
        >
          {mobileOpen
            ? <X size={21}/>
            : <Menu size={21}/>}
        </button>

        <Link
          to="/applicants"
          className="nova-freelance-brand"
        >
          <img src={Logo} alt="Allnova"/>
        </Link>

        <div className="nova-freelance-actions">
          {renderNotification()}
          {renderAccount(true)}
        </div>
      </nav>

      {mobileOpen && (
        <div
          id="nova-freelance-mobile-menu"
          className="nova-freelance-mobile-menu"
        >
          <ul>
            {navLinks.map(({ name, path, icon: Icon }) => (
              <li key={path}>
                <NavLink
                  to={path}
                  end={path === "/applicants"}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `nova-freelance-mobile-link ${isActive ? "is-active" : ""}`
                  }
                >
                  <Icon size={19} strokeWidth={1.8}/>
                  <span>{name}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      )}

      {drawerVisible && (
        <ActivitiesDrawer
          open={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
        />
      )}
    </header>
  );
};

export default ApplicantsNavbar;
