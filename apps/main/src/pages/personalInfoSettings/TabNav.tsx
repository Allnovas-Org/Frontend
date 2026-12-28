import React from "react";
import {
    User,
    Briefcase,
    ShoppingBag,
    Star,
} from "lucide-react";

import type { TabType } from "../../types";

interface TabNavProps {
    activeTab: TabType;
    setActiveTab: (tab: TabType) => void;
}

const tabs = [
    { name: "Profile" as TabType, label: "Overview", icon: User },
    { name: "Portfolio" as TabType, label: "Portfolio", icon: Briefcase },
    { name: "Catalogue" as TabType, label: "Services", icon: ShoppingBag },
    { name: "Review" as TabType, label: "Reviews", icon: Star },
];

const TabNav: React.FC<TabNavProps> = ({
    activeTab,
    setActiveTab,
}) => (
    <nav
        className="nova-profile-tabs"
        aria-label="Professional profile sections"
    >
        {tabs.map((tab) => {
            const Icon = tab.icon;

            return (
                <button
                    type="button"
                    key={tab.name}
                    aria-current={
                        activeTab === tab.name ? "page" : undefined
                    }
                    className={
                        activeTab === tab.name ? "is-active" : ""
                    }
                    onClick={() => setActiveTab(tab.name)}
                >
                    <Icon size={18}/>
                    {tab.label}
                </button>
            );
        })}
    </nav>
);

export default TabNav;
