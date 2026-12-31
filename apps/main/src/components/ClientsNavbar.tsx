import { AllnovaMinimalArrow as ArrowUpRight } from "../../../../shared/ui/AllnovaArrows";
import { Store as ServiceStoreIcon } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import logo from "../assets/allnova-logo-black.png";
import { Drawer } from "@mui/material";
import { Bell, MessageCircle, BriefcaseBusiness, UsersRound, Plus, Menu, X, ChevronDown } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import UserDropdown from "../pages/applicants/UserDropdown";
import NotificationModal from "../pages/clients/Notifications/modals/NotificationModal";
import user from "../assets/applicants/user.png";
import { useClientProfilePhoto } from "../hooks/useClientProfilePhoto";
import { useNotificationCount } from "../hooks/useNotifications";
import "./client-navigation-premium.css";
import "./freelance-navigation.css";

const clientHeaderLinks = [
    { title: "Messages", url: "/clients/messages", icon: MessageCircle },
    { title: "Projects", url: "/clients/projects", icon: BriefcaseBusiness },
    { title: "Spotlight Talents", url: "/clients", icon: UsersRound },
    { title: "Explore Services", url: "/clients/catalogue", icon: ServiceStoreIcon },
    { title: "Community", url: "/clients/community", icon: UsersRound },
];

const ClientNavbar: React.FC = () => {
    const [openMobileNav, setOpenMobileNav] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isMobileDropdownOpen, setIsMobileDropdownOpen] = useState(false);
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);

    const userBtnRef = useRef<HTMLButtonElement>(null);
    const mobileUserBtnRef = useRef<HTMLButtonElement>(null);

    const currentUser = useAuthStore((s) => s.user);
    const unread = useNotificationCount();
    const { pathname } = useLocation();

    const currentUserId = currentUser?.id;
    const currentUserType = currentUser?.userType;

    const clientUserId =
        currentUserType === "Client" ? currentUserId : undefined;

    const photo = useClientProfilePhoto(clientUserId);
    const [clientPhoto, setClientPhoto] = useState<string | null>(null);
    const photoBlob = photo.data;

    useEffect(() => {
        if (!photoBlob) {
            setClientPhoto(null);
            return;
        }

        const objectUrl = URL.createObjectURL(photoBlob);
        setClientPhoto(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [photoBlob]);

    useEffect(() => {
        if (!photo.error) return;

        const failure = photo.error as { status?: number };

        console.error("Could not load the saved client profile photo.", {
            status: failure.status,
        });
    }, [photo.error]);

    useEffect(() => {
        setOpenMobileNav(false);
        setIsDropdownOpen(false);
        setIsMobileDropdownOpen(false);
    }, [pathname]);

    useEffect(() => {
        const media = window.matchMedia("(max-width: 1100px)");

        const handleResize = () => {
            setOpenMobileNav(false);
            setIsDropdownOpen(false);
            setIsMobileDropdownOpen(false);
        };

        media.addEventListener("change", handleResize);

        return () => media.removeEventListener("change", handleResize);
    }, []);

    const avatarFallback = [
        currentUser?.firstName?.[0],
        currentUser?.lastName?.[0],
    ]
        .filter(Boolean)
        .join("")
        .toUpperCase();

    const avatarSrc =
        currentUserType === "Client"
            ? clientPhoto
            : currentUser?.avatar || user;

    const avatarAlt = currentUser
        ? `${currentUser.firstName} ${currentUser.lastName}`
        : "User";

    const renderAvatar = () =>
        avatarSrc ? (
            <img
                src={avatarSrc}
                alt={avatarAlt}
                className="nova-client-nav-avatar"
            />
        ) : (
            <span
                className="nova-client-nav-avatar nova-client-nav-avatar-fallback"
                role="img"
                aria-label="Profile photo unavailable"
            >
                {avatarFallback || "?"}
            </span>
        );

    const isActive = (url: string) => {
        const current = pathname.replace(/\/+$/, "");

        if (url === "/clients") {
            return [
                "/clients",
                "/clients/saved-talents",
            ].includes(current);
        }

        if (
            url === "/clients/projects" &&
            (
                current.startsWith("/clients/edit-job/") ||
                current.startsWith("/clients/hire/")
            )
        ) {
            return true;
        }

        return current === url || current.startsWith(url + "/");
    };

    const renderNotification = () => (
        <button
            type="button"
            className="nova-client-nav-notification"
            aria-label={
                unread.data
                    ? `Open notifications, ${unread.data} unread`
                    : "Open notifications"
            }
            onClick={() => {
                setIsDropdownOpen(false);
                setIsMobileDropdownOpen(false);
                setIsNotificationOpen(true);
            }}
        >
            <Bell size={20} strokeWidth={1.7} />

            {Boolean(unread.data) && (
                <span className="nova-client-nav-count">
                    {unread.data}
                </span>
            )}
        </button>
    );

    return (
        <header data-messaging-navbar className="nova-client-navbar nova-freelance-navbar">
            <nav
                className="nova-client-nav-desktop"
                aria-label="Client navigation"
            >
                <Link to="/clients" className="nova-client-nav-brand">
                    <img src={logo} alt="Allnova" />
                </Link>

                <ul className="nova-client-nav-links">
                    {clientHeaderLinks.map(({ title, url, icon: Icon }) => (
                        <li key={url}>
                            <Link
                                to={url}
                                className={`nova-client-nav-link ${isActive(url) ? "is-active" : ""}`}
                                aria-current={isActive(url) ? "page" : undefined}
                            >
                                <Icon size={17} strokeWidth={1.8} />
                                <span>{title}</span>
                            </Link>
                        </li>
                    ))}
                </ul>

                <div className="nova-client-nav-actions">
                    <Link
                        to="/clients/post-a-job"
                        className="nova-client-nav-post"
                        aria-current={
                            isActive("/clients/post-a-job")
                                ? "page"
                                : undefined
                        }
                    >
                        <Plus size={18} />
                        Post a Job
                    </Link>

                    <span
                        className="nova-client-nav-separator"
                        aria-hidden="true"
                    />

                    {renderNotification()}

                    <div className="nova-client-nav-account">
                        <button
                            type="button"
                            ref={userBtnRef}
                            className="nova-client-nav-profile"
                            aria-label="Open user menu"
                            aria-expanded={isDropdownOpen}
                            onClick={() => setIsDropdownOpen(v => !v)}
                        >
                            {renderAvatar()}

                            <ChevronDown
                                size={15}
                                className={isDropdownOpen ? "is-rotated" : ""}
                            />
                        </button>

                        <UserDropdown
                            open={isDropdownOpen}
                            anchorRef={userBtnRef}
                            onClose={() => setIsDropdownOpen(false)}
                            avatarSrc={avatarSrc}
                            avatarFallback={avatarFallback}
                        />
                    </div>
                </div>
            </nav>

            <nav
                className="nova-client-nav-mobile"
                aria-label="Mobile client navigation"
            >
                <Link to="/clients" className="nova-client-nav-brand">
                    <img src={logo} alt="Allnova" />
                </Link>

                <div className="nova-client-nav-actions">
                    {renderNotification()}

                    <div className="nova-client-nav-account">
                        <button
                            type="button"
                            ref={mobileUserBtnRef}
                            className="nova-client-nav-profile"
                            aria-label="Open user menu"
                            aria-expanded={isMobileDropdownOpen}
                            onClick={() => setIsMobileDropdownOpen(v => !v)}
                        >
                            {renderAvatar()}
                        </button>

                        <UserDropdown
                            open={isMobileDropdownOpen}
                            anchorRef={mobileUserBtnRef}
                            onClose={() => setIsMobileDropdownOpen(false)}
                            avatarSrc={avatarSrc}
                            avatarFallback={avatarFallback}
                        />
                    </div>

                    <button
                        type="button"
                        className="nova-client-nav-menu"
                        aria-label="Open mobile menu"
                        aria-expanded={openMobileNav}
                        onClick={() => {
                            setIsMobileDropdownOpen(false);
                            setOpenMobileNav(true);
                        }}
                    >
                        <Menu size={22} strokeWidth={1.8} />
                    </button>
                </div>
            </nav>

            <Drawer
                anchor="right"
                open={openMobileNav}
                onClose={() => setOpenMobileNav(false)}
                PaperProps={{
                    sx: {
                        width: "min(88vw, 360px)",
                        borderRadius: "24px 0 0 24px",
                        backgroundColor: "#fff",
                    },
                }}
            >
                <div className="nova-client-nav-drawer">
                    <div className="nova-client-drawer-heading">
                        <img src={logo} alt="Allnova" />

                        <button
                            type="button"
                            className="nova-client-nav-menu"
                            aria-label="Close mobile menu"
                            onClick={() => setOpenMobileNav(false)}
                        >
                            <X size={21} />
                        </button>
                    </div>

                    <div className="nova-client-drawer-welcome">
                        <span>YOUR WORKSPACE</span>

                        <h2>
                            Welcome{currentUser?.firstName
                                ? `, ${currentUser.firstName}`
                                : ""}.
                        </h2>

                        <p>Find talent. Build something great.</p>

                        <div
                            className="nova-client-drawer-orb"
                            aria-hidden="true"
                        />
                    </div>

                    <div className="nova-client-drawer-label">
                        WORKSPACE
                    </div>

                    <nav aria-label="Workspace menu">
                        <ul className="nova-client-drawer-links">
                            {clientHeaderLinks.map(({ title, url, icon: Icon }) => (
                                <li key={url}>
                                    <Link
                                        to={url}
                                        className={`nova-client-drawer-link ${isActive(url) ? "is-active" : ""}`}
                                        aria-current={
                                            isActive(url) ? "page" : undefined
                                        }
                                        onClick={() => setOpenMobileNav(false)}
                                    >
                                        <span className="nova-client-drawer-icon">
                                            <Icon size={20} strokeWidth={1.7} />
                                        </span>

                                        <span>{title}</span>

                                        <ArrowUpRight
                                            size={15}
                                            className="nova-client-drawer-arrow"
                                        />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <Link
                        to="/clients/post-a-job"
                        className="nova-client-nav-post nova-client-drawer-post"
                        aria-current={
                            isActive("/clients/post-a-job")
                                ? "page"
                                : undefined
                        }
                        onClick={() => setOpenMobileNav(false)}
                    >
                        <Plus size={20} />
                        Post a Job
                        <ArrowUpRight size={17} />
                    </Link>

                    <div className="nova-client-drawer-footer">
                        <img src={logo} alt="Allnova" />
                        <p>Co-creating your vision.</p>
                    </div>
                </div>
            </Drawer>

            <NotificationModal
                open={isNotificationOpen}
                onClose={() => setIsNotificationOpen(false)}
            />
        </header>
    );
};

export default ClientNavbar;
