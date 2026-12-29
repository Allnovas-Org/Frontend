import React, {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";
import { useQuery } from "@tanstack/react-query";
import {
    createTheme,
    ThemeProvider,
} from "@mui/material/styles";
import { useAuthStore } from "../store/useAuthStore";
import {
    getFreelancerSettings,
    getClientSettings,
} from "../services/client-settings.service";
import "./freelancer-theme.css";

const timezones: Record<string, string> = {
    "Pacific Time (PST)": "America/Los_Angeles",
    "Mountain Time (MST)": "America/Denver",
    "Central Time (CST)": "America/Chicago",
    "Eastern Time (EST)": "America/New_York",
    "UTC": "UTC",
    "West Africa Time (WAT)": "Africa/Lagos",
    "East Africa Time (EAT)": "Africa/Nairobi",
    "Central Africa Time (CAT)": "Africa/Harare",
    "Greenwich Mean Time (GMT)": "Etc/GMT",
    "Central European Time (CET)": "Europe/Paris",
    "India Standard Time (IST)": "Asia/Kolkata",
    "China Standard Time (CST)": "Asia/Shanghai",
    "Japan Standard Time (JST)": "Asia/Tokyo",
    "Australian Eastern Time (AET)": "Australia/Sydney",
};

const PreferencesContext = createContext({
    timezone: "UTC",
});

export function useFreelancerPreferences() {
    return useContext(PreferencesContext);
}

export function formatFreelancerDate(
    value: string | Date,
    timezone: string,
    options: Intl.DateTimeFormatOptions = {
        dateStyle: "medium",
        timeStyle: "short",
    },
): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return new Intl.DateTimeFormat("en-GB", {
        ...options,
        timeZone: timezones[timezone] || "UTC",
    }).format(date);
}

export function FreelancerDate({
    value,
    options,
}: {
    value: string;
    options?: Intl.DateTimeFormatOptions;
}) {
    const { timezone } = useFreelancerPreferences();
    const user = useAuthStore((state) => state.user);

    if (user?.userType !== "Freelancer" && user?.userType !== "Client") {
        const date = new Date(value);
        return <>{Number.isNaN(date.getTime())
            ? "Date unavailable"
            : date.toLocaleString(undefined, options)}</>;
    }

    return <>{formatFreelancerDate(
        value, timezone, options
    )}</>;
}

const lightTheme = createTheme({
    palette: { mode: "light" },
});

const darkTheme = createTheme({
    palette: {
        mode: "dark",
        primary: { main: "#c78bdd" },
        background: {
            default: "#17121c",
            paper: "#241c2b",
        },
    },
});

export function FreelancerPreferencesProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = useAuthStore((state) => state.user);
    const active = user?.userType === "Freelancer"
        || user?.userType === "Client";

    const settings = useQuery({
        queryKey: [
            user?.userType === "Client"
                ? "client-settings"
                : "freelancer-settings",
            user?.id
        ],
        queryFn: ({ signal }) =>
            user?.userType === "Client"
                ? getClientSettings(signal)
                : getFreelancerSettings(signal),
        enabled: active && Boolean(user?.id),
        staleTime: 60_000,
        retry: false,
    });

    const [systemDark, setSystemDark] = useState(
        () => window.matchMedia(
            "(prefers-color-scheme: dark)"
        ).matches,
    );

    useEffect(() => {
        const media = window.matchMedia(
            "(prefers-color-scheme: dark)"
        );

        const update = () => setSystemDark(media.matches);

        media.addEventListener("change", update);

        return () =>
            media.removeEventListener("change", update);
    }, []);

    const preferences = active
        ? settings.data?.preferences
        : undefined;

    const dark = Boolean(
        active && (
            preferences?.theme === "Dark" ||
            (
                preferences?.theme === "System" &&
                systemDark
            )
        )
    );

    useEffect(() => {
        if (dark) {
            document.documentElement.dataset.freelancerTheme =
                "dark";
        } else {
            delete document.documentElement.dataset.freelancerTheme;
        }

        return () => {
            delete document.documentElement.dataset.freelancerTheme;
        };
    }, [dark]);

    return (
        <PreferencesContext.Provider
            value={{
                timezone: preferences?.timezone || "UTC",
            }}
        >
            {active ? (
                <ThemeProvider
                    theme={dark ? darkTheme : lightTheme}
                >
                    {children}
                </ThemeProvider>
            ) : children}
        </PreferencesContext.Provider>
    );
}


export function useFreelancerDateFormatter() {
    const { timezone } = useFreelancerPreferences();
    const user = useAuthStore((state) => state.user);
    const active = user?.userType === "Freelancer"
        || user?.userType === "Client";

    return (
        value: string | Date,
        options?: Intl.DateTimeFormatOptions,
        locale?: string | string[],
    ): string => {
        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Date unavailable";
        }

        if (active) {
            return formatFreelancerDate(
                date, timezone, options
            );
        }

        return date.toLocaleString(locale, options);
    };
}
