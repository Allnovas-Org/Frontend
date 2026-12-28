import React, { useState } from "react";
import {
    Award,
    ExternalLink,
    Globe,
    Github,
    Linkedin,
    Pencil,
    Plus,
    Trash2,
    X,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
    getProfessionalCredentials,
    saveProfessionalCredentials,
    type ProfessionalCredentials as Credentials,
    type ProfessionalCertification,
    type ProfessionalLinks,
} from "../../services/freelancer-onboarding.service";
import { getApiErrorMessage } from "../../utils/apiError";

const links = [
    { key: "website", label: "Personal website", icon: Globe },
    { key: "linkedin", label: "LinkedIn", icon: Linkedin },
    { key: "github", label: "GitHub", icon: Github },
    { key: "portfolio", label: "External portfolio", icon: ExternalLink },
] as const;

const emptyCertificate = (): ProfessionalCertification => ({
    title: "",
    issuer: "",
    issued_on: "",
    expires_on: null,
    credential_url: "",
});

const safeLink = (value?: string) => {
    if (!value) return undefined;

    try {
        const url = new URL(value);

        return url.protocol === "https:" &&
            !url.username && !url.password
            ? url.href
            : undefined;
    } catch {
        return undefined;
    }
};

export default function ProfessionalCredentials({
    userId,
}: {
    userId: string;
}) {
    const client = useQueryClient();
    const key = ["professional-credentials", userId];

    const query = useQuery({
        queryKey: key,
        queryFn: getProfessionalCredentials,
        retry: false,
    });

    const [editing, setEditing] = useState<
        "links" | "certifications" | null
    >(null);

    const [draft, setDraft] = useState<Credentials>({
        links: {},
        certifications: [],
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const open = (section: "links" | "certifications") => {
        if (!query.data) return;

        setDraft({
            links: { ...query.data.links },
            certifications: query.data.certifications.map(
                (item) => ({ ...item })
            ),
        });

        setError("");
        setEditing(section);
    };

    const updateLink = (
        field: keyof ProfessionalLinks,
        value: string
    ) => {
        setDraft((previous) => ({
            ...previous,
            links: { ...previous.links, [field]: value },
        }));
    };

    const updateCertificate = (
        index: number,
        changes: Partial<ProfessionalCertification>
    ) => {
        setDraft((previous) => ({
            ...previous,
            certifications: previous.certifications.map(
                (item, i) => i === index
                    ? { ...item, ...changes }
                    : item
            ),
        }));
    };

    const save = async (event: React.FormEvent) => {
        event.preventDefault();

        if (!editing || saving) return;

        setSaving(true);
        setError("");

        try {
            const result = await saveProfessionalCredentials(
                editing === "links"
                    ? { links: draft.links }
                    : { certifications: draft.certifications }
            );

            client.setQueryData(key, result);

            void client.invalidateQueries({
                queryKey: ["profile-strength", userId],
            });

            setEditing(null);
        } catch (requestError) {
            setError(getApiErrorMessage(
                requestError,
                "Could not save your professional information."
            ));
        } finally {
            setSaving(false);
        }
    };

    if (query.isPending) {
        return <section className="nova-profile-content-card">
            <h3>Professional credentials</h3>
            <p>Loading saved information...</p>
        </section>;
    }

    if (query.isError || !query.data) {
        return <section className="nova-profile-content-card">
            <h3>Professional credentials</h3>
            <p>Could not load your professional information.</p>
            <button
                type="button"
                className="nova-profile-edit"
                onClick={() => void query.refetch()}
            >
                Retry
            </button>
        </section>;
    }

    const data = query.data;

    return (
        <div className="nova-credentials">
            <section className="nova-profile-content-card">
                <header className="nova-profile-section-header">
                    <h3><Globe size={19}/> Professional links</h3>
                    <button
                        type="button"
                        className="nova-profile-edit"
                        onClick={() => open("links")}
                    >
                        <Pencil size={13}/> Edit links
                    </button>
                </header>

                {!links.some(item => safeLink(data.links[item.key])) && (
                    <p className="nova-profile-empty-text">
                        Connect your professional website, social
                        profiles and external portfolio.
                    </p>
                )}

                <div className="nova-credential-links">
                    {links.map((item) => {
                        const href = safeLink(data.links[item.key]);
                        const Icon = item.icon;

                        return href ? (
                            <a
                                key={item.key}
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Icon size={18}/>
                                <span>{item.label}</span>
                                <ExternalLink size={13}/>
                            </a>
                        ) : null;
                    })}
                </div>
            </section>

            <section className="nova-profile-content-card">
                <header className="nova-profile-section-header">
                    <h3><Award size={19}/> Certifications</h3>

                    <button
                        type="button"
                        className="nova-profile-edit"
                        onClick={() => open("certifications")}
                    >
                        <Plus size={14}/>
                        {data.certifications.length
                            ? "Manage"
                            : "Add certification"}
                    </button>
                </header>

                {!data.certifications.length && (
                    <p className="nova-profile-empty-text">
                        Showcase your professional qualifications,
                        licences and industry certifications.
                    </p>
                )}

                {data.certifications.map((item, index) => (
                    <article
                        key={index}
                        className="nova-credential-certificate"
                    >
                        <span className="nova-profile-detail-icon">
                            <Award size={22}/>
                        </span>

                        <div>
                            <h4>{item.title}</h4>
                            <p>{item.issuer}</p>
                            <small>
                                Issued {item.issued_on}
                                {item.expires_on &&
                                    ` · Expires ${item.expires_on}`}
                            </small>

                            {safeLink(item.credential_url) && (
                                <a
                                    href={safeLink(item.credential_url)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    View credential <ExternalLink size={12}/>
                                </a>
                            )}
                        </div>
                    </article>
                ))}
            </section>

            {editing && (
                <div className="nova-credential-overlay">
                    <form
                        className="nova-credential-editor"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="nova-credential-title"
                        onSubmit={save}
                        onKeyDown={(event) => {
                            if (event.key === "Escape" && !saving) {
                                setEditing(null);
                            }
                        }}
                    >
                        <header>
                            <h2 id="nova-credential-title">
                                {editing === "links"
                                    ? "Edit professional links"
                                    : "Manage certifications"}
                            </h2>

                            <button
                                type="button"
                                aria-label="Close editor"
                                disabled={saving}
                                onClick={() => setEditing(null)}
                            >
                                <X size={21}/>
                            </button>
                        </header>

                        {error && (
                            <p role="alert" className="text-red-700 text-sm">
                                {error}
                            </p>
                        )}

                        <fieldset disabled={saving}>
                            {editing === "links" ? (
                                links.map((item) => (
                                    <label key={item.key}>
                                        {item.label}
                                        <input
                                            type="url"
                                            maxLength={500}
                                            placeholder="https://"
                                            value={draft.links[item.key] || ""}
                                            onChange={(event) => updateLink(
                                                item.key,
                                                event.target.value
                                            )}
                                        />
                                    </label>
                                ))
                            ) : (
                                <>
                                    {draft.certifications.map((item, index) => (
                                        <div
                                            key={index}
                                            className="nova-credential-fields"
                                        >
                                            <div className="nova-profile-section-header">
                                                <h3>Certification {index + 1}</h3>

                                                <button
                                                    type="button"
                                                    aria-label="Remove certification"
                                                    onClick={() => setDraft(
                                                        previous => ({
                                                            ...previous,
                                                            certifications:
                                                                previous.certifications.filter(
                                                                    (_, i) => i !== index
                                                                ),
                                                        })
                                                    )}
                                                >
                                                    <Trash2 size={17}/>
                                                </button>
                                            </div>

                                            <label>
                                                Certification title
                                                <input
                                                    required
                                                    maxLength={150}
                                                    value={item.title}
                                                    onChange={event => updateCertificate(
                                                        index, { title: event.target.value }
                                                    )}
                                                />
                                            </label>

                                            <label>
                                                Issuing organisation
                                                <input
                                                    required
                                                    maxLength={150}
                                                    value={item.issuer}
                                                    onChange={event => updateCertificate(
                                                        index, { issuer: event.target.value }
                                                    )}
                                                />
                                            </label>

                                            <label>
                                                Issue date
                                                <input
                                                    required
                                                    type="date"
                                                    value={item.issued_on}
                                                    onChange={event => updateCertificate(
                                                        index, { issued_on: event.target.value }
                                                    )}
                                                />
                                            </label>

                                            <label>
                                                Expiry date (optional)
                                                <input
                                                    type="date"
                                                    value={item.expires_on || ""}
                                                    onChange={event => updateCertificate(
                                                        index,
                                                        { expires_on: event.target.value || null }
                                                    )}
                                                />
                                            </label>

                                            <label>
                                                Credential URL (optional)
                                                <input
                                                    type="url"
                                                    maxLength={500}
                                                    placeholder="https://"
                                                    value={item.credential_url || ""}
                                                    onChange={event => updateCertificate(
                                                        index,
                                                        { credential_url: event.target.value }
                                                    )}
                                                />
                                            </label>
                                        </div>
                                    ))}

                                    <button
                                        type="button"
                                        className="nova-profile-edit"
                                        disabled={draft.certifications.length >= 30}
                                        onClick={() => setDraft(previous => ({
                                            ...previous,
                                            certifications: [
                                                ...previous.certifications,
                                                emptyCertificate(),
                                            ],
                                        }))}
                                    >
                                        <Plus size={16}/> Add certification
                                    </button>
                                </>
                            )}
                        </fieldset>

                        <footer>
                            <button
                                type="button"
                                className="nova-profile-edit"
                                disabled={saving}
                                onClick={() => setEditing(null)}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="nova-credential-save"
                                disabled={saving}
                            >
                                {saving ? "Saving..." : "Save changes"}
                            </button>
                        </footer>
                    </form>
                </div>
            )}
        </div>
    );
}
