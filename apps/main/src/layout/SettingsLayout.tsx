import React from "react";
import {
    Outlet,
    NavLink,
} from "react-router-dom";

import {
    UserRound,
    Bell,
    ShieldCheck,
    CreditCard,
    SlidersHorizontal,
    Wallet,
    Settings2,
} from "lucide-react";

import { useAuthStore } from "../store/useAuthStore";
import SettingsSidebar from "../pages/settings/components/SettingsSidebar";
import "./freelancer-settings-premium.css";

const links = [
    { label: "Profile", path: "/settings", icon: UserRound },
    { label: "Notifications", path: "/settings/notifications", icon: Bell },
    { label: "Security", path: "/settings/security", icon: ShieldCheck },
    { label: "Billing", path: "/settings/billing", icon: CreditCard },
    { label: "Preferences", path: "/settings/preferences", icon: SlidersHorizontal },
    { label: "Withdraw", path: "/settings/withdraw", icon: Wallet },
];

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

    return (
        <div className="nova-settings-page">
            <header className="nova-settings-heading">
                <span className="nova-settings-eyebrow">
                    YOUR WORKSPACE
                </span>
                <h1>Account settings</h1>
                <p>
                    Manage your personal information, security and preferences.
                </p>
            </header>

            <div className="nova-settings-layout">
                <aside className="nova-settings-sidebar">
                    <div className="nova-settings-sidebar-heading">
                        <Settings2 size={22} strokeWidth={1.7}/>
                        <span>Settings</span>
                    </div>

                    <nav aria-label="Account settings">
                        {links.map(({ label, path, icon: Icon }) => (
                            <NavLink
                                key={path}
                                to={path}
                                end={path === "/settings"}
                                className={({ isActive }) =>
                                    `nova-settings-link ${isActive ? "is-active" : ""}`
                                }
                            >
                                <Icon size={19} strokeWidth={1.7}/>
                                <span>{label}</span>
                            </NavLink>
                        ))}
                    </nav>

                    <div className="nova-settings-sidebar-footer">
                        <ShieldCheck size={17}/>
                        <span>Your account. Your control.</span>
                    </div>
                </aside>

                <main className="nova-settings-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default SettingsLayout;
