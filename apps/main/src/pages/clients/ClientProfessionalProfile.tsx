import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
    ArrowLeft, BadgeCheck, BriefcaseBusiness,
    Globe, MapPin, CalendarDays, ExternalLink,
} from "lucide-react";
import { api } from "../../lib/axios";
import { useAuthStore } from "../../store/useAuthStore";
import "./client-professional-profile.css";

interface ProfessionalProfile {
    id: string;
    name: string;
    title: string;
    description: string;
    country: string;
    member_since: string;
    account_type: string;
    verified: boolean;
    is_owner: boolean;
    visible_to_freelancers: boolean;
    has_cover_photo: boolean;
    has_photo: boolean;
    business: {
        name: string;
        industry: string;
        size: number;
    } | null;
    languages: {
        language: string;
        proficiency_level: string;
    }[];
    professional_links: Record<string, string>;
    hiring: {
        posted: number;
        open: number;
    };
    open_jobs: {
        id: string;
        title: string;
        category: string;
        published_at: string;
    }[];
}

function useProfileImage(
    endpoint: string,
    enabled: boolean,
    viewerId?: string,
) {
    const [url, setUrl] = useState("");

    useEffect(() => {
        setUrl("");
        if (!enabled || !viewerId) return;

        const controller = new AbortController();
        let objectUrl = "";

        api.get<Blob>(endpoint, {
            responseType: "blob",
            signal: controller.signal,
        }).then(response => {
            if (controller.signal.aborted) return;
            objectUrl = URL.createObjectURL(response.data);
            setUrl(objectUrl);
        }).catch(() => {});

        return () => {
            controller.abort();
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [endpoint, enabled, viewerId]);

    return url;
}

export default function ClientProfessionalProfile() {
    const { clientId } = useParams();
    const user = useAuthStore(state => state.user);

    const endpoint =
        `/client/professional-profile/${clientId}/`;

    const query = useQuery({
        queryKey: [
            "client-professional-profile",
            user?.id,
            user?.userType,
            clientId,
        ],
        queryFn: async () =>
            (await api.get<ProfessionalProfile>(endpoint)).data,
        enabled: Boolean(clientId && user?.id),
        retry: false,
        staleTime: 0,
        gcTime: 0,
    });

    const profile = query.data;

    const photo = useProfileImage(
        endpoint + "photo/",
        Boolean(profile?.has_photo && !query.isError),
        user?.id,
    );

    const cover = useProfileImage(
        endpoint + "cover/",
        Boolean(profile?.has_cover_photo && !query.isError),
        user?.id,
    );

    const back = user?.userType === "Client"
        ? "/clients/profile"
        : "/applicants";

    if (query.isPending) {
        return <div className="cpp-state">
            Loading professional profile...
        </div>;
    }

    if (query.isError || !profile) {
        return <div className="cpp-state">
            <h2>Profile unavailable</h2>
            <p>This profile may be private or unavailable.</p>
            <Link to={back}>Return to workspace</Link>
        </div>;
    }

    const initials = profile.name.split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map(word => word[0])
        .join("").toUpperCase();

    const joined = new Date(profile.member_since)
        .toLocaleDateString(undefined, {
            month: "long",
            year: "numeric",
        });

    return (
        <main className="cpp-page">
            <div className="cpp-toolbar">
                <Link to={back}>
                    <ArrowLeft size={17} />
                    {profile.is_owner
                        ? "Back to my profile"
                        : "Back to jobs"}
                </Link>
                <span>Client professional profile</span>
            </div>

            {profile.is_owner && (
                <div className="cpp-visibility">
                    <span>
                        {profile.visible_to_freelancers
                            ? "Your profile is visible to eligible freelancers."
                            : "Your profile is currently private."}
                    </span>
                    <Link to="/clients/settings/preferences">
                        Manage visibility
                    </Link>
                </div>
            )}

            <section className="cpp-hero">
                <div className="cpp-cover">
                    {cover && <img src={cover} alt="" />}
                </div>

                <div className="cpp-identity">
                    <div className="cpp-avatar">
                        {photo
                            ? <img src={photo} alt={profile.name} />
                            : initials || "C"}
                    </div>

                    <div className="cpp-name">
                        <h1>{profile.name || "Client"}</h1>
                        <p>{profile.title}</p>
                        <div className="cpp-meta">
                            {profile.country && <span>
                                <MapPin size={15} />
                                {profile.country}
                            </span>}
                            <span>
                                <BriefcaseBusiness size={15} />
                                {profile.account_type}
                            </span>
                            {profile.verified && <span className="cpp-verified">
                                <BadgeCheck size={16} />
                                Verified identity
                            </span>}
                        </div>
                    </div>
                </div>

                <div className="cpp-stats">
                    <div>
                        <strong>{profile.hiring.posted}</strong>
                        <span>Published jobs</span>
                    </div>
                    <div>
                        <strong>{profile.hiring.open}</strong>
                        <span>Open opportunities</span>
                    </div>
                    <div>
                        <strong>{joined}</strong>
                        <span>Member since</span>
                    </div>
                </div>
            </section>

            <div className="cpp-layout">
                <div className="cpp-main">
                    <section className="cpp-card">
                        <h2>About {profile.business ? "the company" : "the client"}</h2>
                        <p className="cpp-description">
                            {profile.description || "No biography provided yet."}
                        </p>
                    </section>

                    {profile.business && (
                        <section className="cpp-card">
                            <h2>Business information</h2>
                            <dl className="cpp-details">
                                <dt>Company</dt>
                                <dd>{profile.business.name}</dd>
                                <dt>Industry</dt>
                                <dd>{profile.business.industry || "Not provided"}</dd>
                                <dt>Company size</dt>
                                <dd>{profile.business.size || "Not provided"}</dd>
                            </dl>
                        </section>
                    )}

                    <section className="cpp-card">
                        <h2>Open opportunities</h2>
                        {profile.open_jobs.length
                            ? profile.open_jobs.map(job => (
                                <div className="cpp-job" key={job.id}>
                                    <BriefcaseBusiness size={21} />
                                    <div>
                                        <strong>{job.title}</strong>
                                        <p>{job.category || "Project"}</p>
                                    </div>
                                </div>
                            ))
                            : <p>No open opportunities at the moment.</p>}
                    </section>

                    <section className="cpp-card">
                        <h2>Client reviews</h2>
                        <p>Client reviews are not available yet.</p>
                    </section>
                </div>

                <aside className="cpp-side">
                    <section className="cpp-card">
                        <h2>Client information</h2>
                        <div className="cpp-info">
                            <CalendarDays size={18} />
                            <div>
                                <small>Member since</small>
                                <strong>{joined}</strong>
                            </div>
                        </div>
                        <div className="cpp-info">
                            <MapPin size={18} />
                            <div>
                                <small>Location</small>
                                <strong>{profile.country || "Not provided"}</strong>
                            </div>
                        </div>
                        <div className="cpp-info">
                            <Globe size={18} />
                            <div>
                                <small>Languages</small>
                                {profile.languages.length
                                    ? profile.languages.map(item => (
                                        <p key={item.language}>
                                            {item.language} · {item.proficiency_level}
                                        </p>
                                    ))
                                    : <p>Not provided</p>}
                            </div>
                        </div>
                    </section>

                    <section className="cpp-card">
                        <h2>Professional links</h2>
                        {Object.entries(profile.professional_links).length
                            ? Object.entries(profile.professional_links).map(
                                ([key, value]) => (
                                    <a
                                        className="cpp-external"
                                        key={key}
                                        href={value}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        {key === "linkedin" ? "LinkedIn" : "Website"}
                                        <ExternalLink size={15} />
                                    </a>
                                )
                            )
                            : <p>No professional links added.</p>}
                    </section>
                </aside>
            </div>
        </main>
    );
}
