import React, { useEffect, useRef, useState } from "react";
import { Camera, Eye, Pencil, CheckCircle2, Circle, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@mui/material";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/axios";

interface Workspace {
    has_cover_photo: boolean;
    professional_links: {
        linkedin?: string;
        website?: string;
    };
    strength: number;
    checklist: {
        key: string;
        label: string;
        weight: number;
        completed: boolean;
    }[];
}

const endpoint = "/client/profile-workspace/";

export function useClientWorkspace(userId?: string) {
    return useQuery({
        queryKey: ["client-profile-workspace", userId],
        queryFn: async () => {
            const response = await api.get<Workspace>(endpoint);
            return response.data;
        },
        enabled: Boolean(userId),
        retry: false,
    });
}

export function ClientCover({
    userId,
    workspace,
}: {
    userId?: string;
    workspace?: Workspace;
}) {
    const input = useRef<HTMLInputElement>(null);
    const queryClient = useQueryClient();
    const [photo, setPhoto] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [version, setVersion] = useState(0);

    useEffect(() => {
        setPhoto("");
        if (!userId || !workspace?.has_cover_photo) return;

        const controller = new AbortController();
        let active = true;
        let url = "";

        api.get(endpoint + "cover/", {
            responseType: "blob",
            signal: controller.signal,
        }).then(response => {
            if (!active) return;
            url = URL.createObjectURL(response.data);
            setPhoto(url);
        }).catch(() => {
            if (active) setError("Could not load your cover photo.");
        });

        return () => {
            active = false;
            controller.abort();
            if (url) URL.revokeObjectURL(url);
        };
    }, [userId, workspace?.has_cover_photo, version]);

    const changeCover = async (file?: File) => {
        if (busy || !userId) return;

        if (file && file.size > 5 * 1024 * 1024) {
            setError("Choose an image smaller than 5 MB.");
            return;
        }

        setBusy(true);
        setError("");

        try {
            if (file) {
                const form = new FormData();
                form.append("cover_photo", file);
                await api.post(endpoint + "cover/", form);
            } else {
                await api.delete(endpoint + "cover/");
            }

            await queryClient.invalidateQueries({
                queryKey: ["client-profile-workspace", userId],
            });
            setVersion(value => value + 1);
        } catch {
            setError("Could not update your cover photo. Please try again.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="cp-cover cp-personal-cover">
            {photo && <img src={photo} alt="Profile cover" />}
            {!photo && <div className="cp-cover-pattern" aria-hidden="true" />}
            <input
                ref={input}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={event => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) void changeCover(file);
                }}
            />
            <div className="cp-cover-controls">
                <button
                    type="button"
                    disabled={busy || !workspace}
                    onClick={() => input.current?.click()}
                >
                    <Camera size={16} />
                    {busy ? "Updating..." : "Edit cover"}
                </button>
                {workspace?.has_cover_photo && (
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => void changeCover()}
                    >
                        Remove
                    </button>
                )}
            </div>
            {error && <p role="alert" className="cp-cover-error">{error}</p>}
        </div>
    );
}

export function ClientProfileStrength({
    workspace,
    loading,
    error,
    onImprove,
}: {
    workspace?: Workspace;
    loading: boolean;
    error: boolean;
    onImprove: (key: string) => void;
}) {
    return (
        <section className="cp-strength">
            <h3>Profile strength</h3>
            {loading ? <p>Loading your profile strength...</p> :
             error || !workspace ? <p>Profile strength is unavailable.</p> : (
                <>
                    <div className="cp-strength-score">
                        <strong>{workspace.strength}%</strong>
                        <span>Complete</span>
                    </div>
                    <div
                        className="cp-strength-track"
                        role="progressbar"
                        aria-label="Profile strength"
                        aria-valuenow={workspace.strength}
                        aria-valuemin={0}
                        aria-valuemax={100}
                    >
                        <span style={{ width: `${workspace.strength}%` }} />
                    </div>
                    <p>Build confidence with potential freelancers.</p>
                    <div className="cp-strength-list">
                        {workspace.checklist.map(item => (
                            <button
                                type="button"
                                key={item.key}
                                disabled={item.completed}
                                onClick={() => onImprove(item.key)}
                            >
                                {item.completed
                                    ? <CheckCircle2 size={17} color="#16845b" />
                                    : <Circle size={17} />}
                                <span>{item.label}</span>
                                {!item.completed && <span>+{item.weight}%</span>}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}

export function ClientProfessionalLinks({
    userId,
    workspace,
}: {
    userId?: string;
    workspace?: Workspace;
}) {
    const queryClient = useQueryClient();
    const [editing, setEditing] = useState(false);
    const [website, setWebsite] = useState("");
    const [linkedin, setLinkedin] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const save = async (event: React.FormEvent) => {
        event.preventDefault();
        if (saving) return;
        setSaving(true);
        setError("");

        try {
            await api.patch(endpoint, { website, linkedin });
            await queryClient.invalidateQueries({
                queryKey: ["client-profile-workspace", userId],
            });
            setEditing(false);
        } catch {
            setError("Could not save links. Use valid HTTPS addresses.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <section className="cp-professional-links" id="cp-professional-links">
            <div className="cp-card-heading">
                <h3>Professional links</h3>
                <button
                    type="button"
                    disabled={!workspace}
                    className="cp-text-button"
                    onClick={() => {
                        setWebsite(workspace?.professional_links.website || "");
                        setLinkedin(workspace?.professional_links.linkedin || "");
                        setError("");
                        setEditing(true);
                    }}
                >
                    <Pencil size={15} /> Edit
                </button>
            </div>

            {!workspace ? <p>Professional links unavailable.</p> :
             !workspace.professional_links.website &&
             !workspace.professional_links.linkedin ? (
                <p>Add links to your professional website and LinkedIn profile.</p>
            ) : (
                Object.entries(workspace.professional_links).map(([key, value]) =>
                    value?.startsWith("https://") && (
                        <a key={key} href={value} target="_blank" rel="noopener noreferrer">
                            {key === "linkedin" ? "LinkedIn" : "Website"}
                        </a>
                    )
                )
            )}

            <Dialog open={editing} onClose={() => !saving && setEditing(false)} fullWidth maxWidth="sm">
                <DialogTitle>Professional links</DialogTitle>
                <DialogContent>
                    <form className="cp-links-form" onSubmit={save}>
                        <label>
                            Website
                            <input type="url" value={website} onChange={e => setWebsite(e.target.value)} placeholder="https://yourwebsite.com" />
                        </label>
                        <label>
                            LinkedIn
                            <input type="url" value={linkedin} onChange={e => setLinkedin(e.target.value)} placeholder="https://www.linkedin.com/in/..." />
                        </label>
                        {error && <p role="alert">{error}</p>}
                        <div className="cp-dialog-actions">
                            <button type="button" disabled={saving} className="cp-button cp-secondary" onClick={() => setEditing(false)}>Cancel</button>
                            <button type="submit" disabled={saving} className="cp-button cp-primary">{saving ? "Saving..." : "Save changes"}</button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </section>
    );
}

export function ClientProfilePreview({
    name,
    photo,
    title,
    description,
    country,
    verified,
}: {
    name: string;
    photo?: string | null;
    title?: string;
    description?: string;
    country?: string | null;
    verified: boolean;
}) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <button type="button" className="cp-button cp-secondary" onClick={() => setOpen(true)}>
                <Eye size={17} /> Preview profile
            </button>
            <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
                <DialogTitle>
                    <div className="cp-card-heading">
                        Profile preview
                        <button type="button" aria-label="Close preview" onClick={() => setOpen(false)}><X size={20} /></button>
                    </div>
                </DialogTitle>
                <DialogContent>
                    <div className="cp-preview">
                        {photo && <img src={photo} alt={name} />}
                        <h2>{name || "Client"}</h2>
                        <p>{title}</p>
                        <p>{country}</p>
                        {verified && <p>Verified identity</p>}
                        <hr />
                        <h3>About</h3>
                        <p>{description || "No description provided."}</p>
                        <small>This preview excludes private contact and verification documents.</small>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
