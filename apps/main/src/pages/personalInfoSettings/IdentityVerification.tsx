import { AllnovaMinimalArrow as ChevronRight } from "../../../../../shared/ui/AllnovaArrows";
import React, { useCallback, useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle, Snackbar, Alert } from "@mui/material";
import { ShieldCheck, X, Clock, ShieldAlert, CheckCircle2 } from "lucide-react";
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
            <section
                className="nova-identity-review"
                data-status={status}
                aria-label="Identity verification"
            >
                <div className="nova-identity-review-header">
                    <div className="nova-identity-review-icon">
                        <ShieldCheck size={23} strokeWidth={1.7} />
                    </div>

                    <div className="nova-identity-review-heading">
                        <strong>Identity verification</strong>
                        <span>Professional account security</span>
                    </div>

                    <span className="nova-identity-status">
                        {status === "verified"
                            ? <CheckCircle2 size={14} />
                            : status === "pending"
                                ? <Clock size={14} />
                                : <ShieldAlert size={14} />}
                        {labels[status] || "Not verified"}
                    </span>
                </div>

                <div className="nova-identity-review-body">
                    <div className="nova-identity-review-copy">
                        <p>{descriptions[status] || descriptions.not_verified}</p>

                        {status !== "verified" && (
                            <small>
                                Approval unlocks proposals, service publishing
                                and new contracts.
                            </small>
                        )}
                    </div>

                    <button
                        type="button"
                        className="nova-identity-outline-button"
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
                                ? "View documents"
                                : status === "rejected"
                                    ? "Update documents"
                                    : "Verify identity"}
                        <ChevronRight size={15} />
                    </button>
                </div>
            </section>

            <Snackbar
                open={Boolean(success)}
                autoHideDuration={4000}
                onClose={() => setSuccess("")}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
                <Alert
                    severity="success"
                    variant="filled"
                    onClose={() => setSuccess("")}
                >
                    {success}
                </Alert>
            </Snackbar>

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
