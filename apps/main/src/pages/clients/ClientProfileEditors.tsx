import React, { useRef, useState } from "react";
import { Camera, Pencil } from "lucide-react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import {
    uploadClientSettingsPhoto,
} from "../../services/client-settings.service";
import {
    replaceClientLanguages,
    type ClientLanguagePreference,
    type LanguageItem,
} from "../../services/client-profile.service";
import LanguageStep from "../auth/ProfileCompletion/client/steps/LanguageStep";

export function ClientAvatarEditor({
    userId,
}: {
    userId?: string;
}) {
    const input = useRef<HTMLInputElement>(null);
    const queryClient = useQueryClient();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function upload(file?: File) {
        if (!file || busy || !userId) return;
        setError("");

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            setError("Choose a JPEG, PNG or WebP image.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Choose an image smaller than 5 MB.");
            return;
        }

        setBusy(true);

        try {
            await uploadClientSettingsPhoto(file);

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ["client-profile-photo", userId],
                }),
                queryClient.invalidateQueries({
                    queryKey: ["client-profile-workspace", userId],
                }),
                queryClient.invalidateQueries({
                    queryKey: ["client-verification", userId],
                }),
            ]);
        } catch {
            setError("Could not update your photo. Please try again.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <input
                ref={input}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    void upload(file);
                }}
            />
            <button
                id="cp-edit-avatar"
                type="button"
                className="cp-avatar-edit"
                aria-label="Edit profile photo"
                title="Edit profile photo"
                disabled={busy || !userId}
                onClick={() => input.current?.click()}
            >
                {busy ? "..." : <Camera size={17} />}
            </button>
            {error && (
                <span role="alert" className="cp-avatar-error">
                    {error}
                </span>
            )}
        </>
    );
}

export function ClientLanguageEditor({
    userId,
    languages,
    disabled,
}: {
    userId?: string;
    languages: ClientLanguagePreference[];
    disabled?: boolean;
}) {
    const queryClient = useQueryClient();
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [draft, setDraft] = useState<LanguageItem[]>([]);

    async function save() {
        if (!userId || busy) return;

        const selected = draft.filter(
            item => item.language || item.proficiency_level
        );

        if (selected.some(item =>
            !item.language || !item.proficiency_level
        )) {
            setError("Select a language and proficiency for each entry.");
            return;
        }

        setBusy(true);
        setError("");

        try {
            await replaceClientLanguages(
                selected as ClientLanguagePreference[]
            );

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ["client-languages", userId],
                }),
                queryClient.invalidateQueries({
                    queryKey: ["client-profile-workspace", userId],
                }),
            ]);

            setOpen(false);
        } catch {
            setError("Could not save your languages. Please try again.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <button
                id="cp-edit-languages"
                type="button"
                className="cp-inline-edit"
                disabled={disabled || !userId}
                onClick={() => {
                    setDraft(languages.length
                        ? languages.map(item => ({ ...item }))
                        : [{ language: "", proficiency_level: "" }]);
                    setError("");
                    setOpen(true);
                }}
            >
                <Pencil size={14} /> Edit languages
            </button>

            <Dialog
                open={open}
                onClose={() => !busy && setOpen(false)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>Language preferences</DialogTitle>
                <DialogContent>
                    <div className="cp-language-editor">
                        <LanguageStep
                            languages={draft}
                            setLanguages={setDraft}
                            disabled={busy}
                        />

                        {error && (
                            <p role="alert" className="text-red-600 text-sm">
                                {error}
                            </p>
                        )}

                        <div className="cp-editor-actions">
                            <button
                                disabled={busy}
                                onClick={() => setOpen(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="cp-editor-save"
                                disabled={busy}
                                onClick={() => void save()}
                            >
                                {busy ? "Saving..." : "Save languages"}
                            </button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
