import React from "react";
import { Outlet, NavLink, Link } from "react-router-dom";
import {
    UserRound, Bell, ShieldCheck, CreditCard,
    SlidersHorizontal, Wallet, ArrowLeft,
    ArrowDownToLine, ChevronRight, Settings2
} from "lucide-react";

import { useAuthStore } from "../store/useAuthStore";
import { useFreelancerPhoto } from "../hooks/useFreelancerPhoto";
import SettingsSidebar from "../pages/settings/components/SettingsSidebar";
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

const SettingsLayout: React.FC = () => {
    const user = useAuthStore(state => state.user);

    // Preserve the existing Client settings layout.
    if (user?.userType !== "Freelancer") {
        return (
            <div className="w-full max-w-[1032px] mx-auto max-md:px-2 px-4 py-8">
                <div className="flex flex-col gap-8">
                    <div>
                        <h1 className="text-3xl font-semibold text-gray-900 mb-2">
                            Account Settings
                        </h1>
                        <p className="text-gray-500 text-base">
                            Manage your preferences, notifications, and account security here
                        </p>
                    </div>
                    <div className="inline-flex lg:gap-12 gap-6">
                        <div className="w-fit max-w-[380px] shrink-0">
                            <SettingsSidebar />
                        </div>
                        <div className="w-full max-w-[948px] bg-white z-10 max-h-[65vh] max-lg:shadow-sm overflow-auto rounded-lg lg:border border-gray-300 p-3">
                            <Outlet />
                        </div>
                    </div>
                </div>
            </div>
        );
    }


    return <FreelancerSettingsWorkspace />;
};

export default SettingsLayout;
