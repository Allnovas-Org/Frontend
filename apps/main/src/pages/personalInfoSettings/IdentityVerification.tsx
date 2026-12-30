import React, { useCallback, useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@mui/material";
import { ShieldCheck, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import VerificationStep from "../auth/ProfileCompletion/freelancer/steps/VerificationStep";

type Props = {
    userId: string;
    status: string;
};

const descriptions: Record<string, string> = {
    not_verified: "Submit your government ID and proof of address to request identity approval.",
    pending: "Your documents are awaiting review by the Allnova team.",
    verified: "Your identity has been approved by Allnova.",
    rejected: "Your identity was not approved. Review and update your documents before requesting another review.",
};

const labels: Record<string, string> = {
    not_verified: "Not verified",
    pending: "Awaiting review",
    verified: "Identity verified",
    rejected: "Action required",
};

export default function IdentityVerification({ userId, status }: Props) {
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const saveRef = useRef<(() => Promise<void>) | null>(null);
    const queryClient = useQueryClient();

    const registerSave = useCallback(
        (_step: number, save: () => Promise<void>) => {
            saveRef.current = save;
        },
        [],
    );

    const onError = useCallback((message: string) => {
        setError(message);
    }, []);

    const submit = async () => {
        if (!saveRef.current || busy) return;

        setBusy(true);
        setError("");

        try {
            await saveRef.current();

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ["profile-verification", userId],
                }),
                queryClient.invalidateQueries({
                    queryKey: ["freelancer-profile-photo", userId],
                }),
            ]);

            setSuccess("Verification details saved.");
            setOpen(false);
        } catch (error: unknown) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Could not save your documents. Please try again.",
            );
        } finally {
            setBusy(false);
        }
    };

    return (
        <>
            <div className="nova-identity-review">
                <div className="nova-identity-review-icon">
                    <ShieldCheck size={21} />
                </div>

                <div className="nova-identity-review-copy">
                    <strong>{labels[status] || "Identity verification"}</strong>
                    <p>{descriptions[status] || descriptions.not_verified}</p>

                    {status !== "verified" && (
                        <small>
                            Approval is required to submit proposals,
                            publish services and accept new contracts.
                        </small>
                    )}

                    {success && <p role="status">{success}</p>}
                </div>

                <button
                    type="button"
                    className="nova-identity-review-button"
                    onClick={() => {
                        setError("");
                        setSuccess("");
                        saveRef.current = null;
                        setOpen(true);
                    }}
                >
                    {status === "verified"
                        ? "Manage verification"
                        : status === "pending"
                            ? "Review documents"
                            : "Verify identity"}
                </button>
            </div>

            <Dialog
                open={open}
                onClose={() => !busy && setOpen(false)}
                fullWidth
                maxWidth="md"
            >
                <DialogTitle>
                    <div className="flex items-center justify-between gap-4">
                        Identity verification
                        <button
                            type="button"
                            aria-label="Close verification"
                            disabled={busy}
                            onClick={() => setOpen(false)}
                        >
                            <X size={22} />
                        </button>
                    </div>
                </DialogTitle>

                <DialogContent dividers>
                    <VerificationStep
                        registerSave={registerSave}
                        onError={onError}
                    />

                    {status === "verified" && (
                        <p className="mt-4 text-sm text-amber-700">
                            Replacing identity documents requires a new
                            administrator review.
                        </p>
                    )}

                    {error && (
                        <p role="alert" className="mt-4 text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => setOpen(false)}
                            className="px-5 py-3 rounded-xl border"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => void submit()}
                            className="nova-identity-review-button"
                        >
                            {busy ? "Saving..." : "Save verification details"}
                        </button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
