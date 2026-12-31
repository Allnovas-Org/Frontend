import { AllnovaMinimalArrow as ChevronRight } from "../../../../shared/ui/AllnovaArrows";
import React, { useEffect, useState } from "react";
import { Outlet, NavLink, Link, useLocation } from "react-router-dom";
import { UserRound, Bell, ShieldCheck, CreditCard, SlidersHorizontal, Wallet, ArrowLeft, ArrowDownToLine, Settings2 } from "lucide-react";

import { useAuthStore } from "../store/useAuthStore";
import { useFreelancerPhoto } from "../hooks/useFreelancerPhoto";
import { useClientProfilePhoto } from "../hooks/useClientProfilePhoto";
import "./client-settings-workspace.css";
import "./freelancer-settings-premium.css";
import "./settings-workspace-v2.css";

const groups = [
    {
        label: "Account",
        links: [
            { label: "Personal information", path: "/settings", icon: UserRound },
            { label: "Security", path: "/settings/security", icon: ShieldCheck },
            { label: "Notifications", path: "/settings/notifications", icon: Bell },
            { label: "Preferences", path: "/settings/preferences", icon: SlidersHorizontal },
        ]
    },
    {
        label: "Finances",
        links: [
            { label: "Billing & earnings", path: "/settings/billing", icon: Wallet },
            { label: "Payment methods", path: "/settings/billing/payment-methods", icon: CreditCard },
            { label: "Withdraw funds", path: "/settings/withdraw", icon: ArrowDownToLine },
        ]
    }
];

const FreelancerSettingsWorkspace: React.FC = () => {
    const user = useAuthStore(state => state.user);
    const photo = useFreelancerPhoto(user?.id);
    const name = [user?.firstName, user?.lastName]
        .filter(Boolean).join(" ");
    const initials = [
        user?.firstName?.[0], user?.lastName?.[0]
    ].filter(Boolean).join("").toUpperCase() || "F";

    return (
        <div className="nova-settings-page nova-settings-v2">
            <header className="nova-settings-heading">
                <Link to="/applicants" className="ns-back">
                    <ArrowLeft size={17}/>
                    Back to dashboard
                </Link>
                <div className="ns-heading-row">
                    <div>
                        <h1>Settings</h1>
                        <p>Manage your account and make Allnova work for you.</p>
                    </div>
                    <Link to="/profile" className="ns-profile-link">
                        <UserRound size={17}/>
                        My profile
                        <ChevronRight size={15}/>
                    </Link>
                </div>
            </header>

            <div className="nova-settings-layout">
                <aside className="nova-settings-sidebar">
                    <div className="ns-account">
                        {photo.photo ? (
                            <img src={photo.photo} alt="" className="ns-avatar"/>
                        ) : (
                            <span className="ns-avatar">{initials}</span>
                        )}
                        <div className="ns-account-copy">
                            <strong>{name || "My account"}</strong>
                            <span>Freelancer account</span>
                        </div>
                    </div>

                    <nav aria-label="Account settings">
                        {groups.map(group => (
                            <div className="ns-nav-group" key={group.label}>
                                <h2>{group.label}</h2>
                                {group.links.map(({label,path,icon: Icon}) => (
                                    <NavLink
                                        key={path}
                                        to={path}
                                        end
                                        className={({isActive}) =>
                                            `nova-settings-link ${isActive ? "is-active" : ""}`
                                        }
                                    >
                                        <Icon size={19} strokeWidth={1.7}/>
                                        <span>{label}</span>
                                        <ChevronRight size={14} className="ns-nav-arrow"/>
                                    </NavLink>
                                ))}
                            </div>
                        ))}
                    </nav>

                    <div className="nova-settings-sidebar-footer">
                        <ShieldCheck size={19} strokeWidth={1.7}/>
                        <div>
                            <strong>Account management</strong>
                            <span>Manage your privacy and security.</span>
                        </div>
                    </div>
                </aside>

                <main className="nova-settings-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

const clientGroups = [
    {
        label: "Account",
        links: [
            {
                label: "Personal info",
                path: "/clients/settings",
                icon: UserRound
            },
            {
                label: "Security",
                path: "/clients/settings/security",
                icon: ShieldCheck
            },
            {
                label: "Notifications",
                path: "/clients/settings/notifications",
                icon: Bell
            },
            {
                label: "Preferences",
                path: "/clients/settings/preferences",
                icon: SlidersHorizontal
            }
        ]
    },
    {
        label: "Billing",
        links: [
            {
                label: "Transactions",
                path: "/clients/settings/billing",
                icon: Wallet
            },
            {
                label: "Payment methods",
                path: "/clients/settings/billing/payment-methods",
                icon: CreditCard
            }
        ]
    }
];

const ClientSettingsWorkspace: React.FC = () => {
    const { pathname } = useLocation();

    const guidance = {
        "/clients/settings": {
            title: "Your account information",
            description: "Keep your personal details up to date. Manage your professional hiring identity from My profile.",
            icon: UserRound
        },
        "/clients/settings/security": {
            title: "Protect your account",
            description: "Manage your password and review signed-in sessions. Sign out any session you do not recognise.",
            icon: ShieldCheck
        },
        "/clients/settings/notifications": {
            title: "Stay informed about your hiring activity",
            description: "Choose which supported notifications you want to receive. Unavailable delivery options remain disabled.",
            icon: Bell
        },
        "/clients/settings/preferences": {
            title: "Control your professional visibility",
            description: "Profile search controls whether eligible freelancers can access your professional profile. Private contact details and identity documents are not included.",
            icon: SlidersHorizontal
        }
    }[pathname.replace(/\/$/, "")];

    const GuidanceIcon = guidance?.icon;

    const user = useAuthStore(state => state.user);
    const photo = useClientProfilePhoto(user?.id);

    const [photoUrl, setPhotoUrl] = useState<string | null>(null);

    useEffect(() => {
        setPhotoUrl(null);

        if (!photo.data) return;

        const url = URL.createObjectURL(photo.data);
        setPhotoUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [photo.data, user?.id]);


    const name = [
        user?.firstName,
        user?.lastName
    ].filter(Boolean).join(" ");

    const initials = [
        user?.firstName?.[0],
        user?.lastName?.[0]
    ].filter(Boolean).join("").toUpperCase() || "C";

    return (
        <div className="nova-settings-page nova-settings-v2 nova-client-settings">
            <header className="nova-settings-heading">
                <Link to="/clients" className="ns-back">
                    <ArrowLeft size={17}/>
                    Back to dashboard
                </Link>

                <div className="ns-heading-row">
                    <div>
                        <h1>Settings</h1>
                        <p>
                            Manage your account, hiring preferences
                            and billing information.
                        </p>
                    </div>

                    <Link
                        to="/clients/profile"
                        className="ns-profile-link"
                    >
                        <UserRound size={17}/>
                        My profile
                        <ChevronRight size={15}/>
                    </Link>
                </div>
            </header>

            <div className="nova-settings-layout">
                <aside className="nova-settings-sidebar">
                    <div className="ns-account">
                        {photoUrl ? (
                            <img
                                src={photoUrl}
                                alt=""
                                className="ns-avatar"
                            />
                        ) : (
                            <span className="ns-avatar">
                                {initials}
                            </span>
                        )}

                        <div className="ns-account-copy">
                            <strong>{name || "My account"}</strong>
                            <span>Client account</span>
                        </div>
                    </div>

                    <nav aria-label="Client account settings">
                        {clientGroups.map(group => (
                            <div
                                className="ns-nav-group"
                                key={group.label}
                            >
                                <h2>{group.label}</h2>

                                {group.links.map(({
                                    label,
                                    path,
                                    icon: Icon
                                }) => (
                                    <NavLink
                                        key={path}
                                        to={path}
                                        end
                                        className={({isActive}) =>
                                            `nova-settings-link ${isActive ? "is-active" : ""}`
                                        }
                                    >
                                        <Icon
                                            size={19}
                                            strokeWidth={1.7}
                                        />
                                        <span>{label}</span>
                                        <ChevronRight
                                            size={14}
                                            className="ns-nav-arrow"
                                        />
                                    </NavLink>
                                ))}
                            </div>
                        ))}
                    </nav>

                    <div className="nova-settings-sidebar-footer">
                        <ShieldCheck
                            size={19}
                            strokeWidth={1.7}
                        />
                        <div>
                            <strong>Account management</strong>
                            <span>
                                Manage your privacy and security.
                            </span>
                        </div>
                    </div>
                </aside>

                <main className="nova-settings-content">
                    {guidance && GuidanceIcon && (
                        <div className="cs-page-intro">
                            <GuidanceIcon size={21} strokeWidth={1.7}/>
                            <div>
                                <strong>{guidance.title}</strong>
                                <p>{guidance.description}</p>
                            </div>
                        </div>
                    )}
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

const SettingsLayout: React.FC = () => {
    const user = useAuthStore(state => state.user);

    if (user?.userType === "Client") {
        return <ClientSettingsWorkspace />;
    }

    return <FreelancerSettingsWorkspace />;
};

export default SettingsLayout;
