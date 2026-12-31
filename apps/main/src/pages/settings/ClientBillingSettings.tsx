import { AllnovaMinimalArrow as ArrowUpRight, AllnovaMinimalArrow as ChevronRight } from "../../../../../shared/ui/AllnovaArrows";
import { FreelancerDate } from "../../preferences/FreelancerPreferences";
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Wallet, Clock3, ReceiptText, CreditCard, ShieldCheck, ChevronLeft, RefreshCw, Info } from "lucide-react";

import { useAuthStore } from "../../store/useAuthStore";
import { getClientBilling } from "../../services/client-billing.service";

import "./client-billing.css";

const money = (minor: string, currency = "NGN") => {
    try {
        const value = BigInt(minor);
        const whole = value / BigInt(100);
        const fraction = String(value % BigInt(100)).padStart(2, "0");

        return `${currency === "NGN" ? "₦" : currency + " "}${whole.toLocaleString("en-NG")}.${fraction}`;
    } catch {
        return "Unavailable";
    }
};

const TestModeNotice = () => (
    <div className="cb-notice">
        <Info size={20} />
        <div>
            <strong>Test payment environment</strong>
            <p>
                Funding records shown here are test transactions.
                They do not represent real money spent or available balances.
                Live payments are not enabled.
            </p>
        </div>
    </div>
);

export const ClientPaymentMethods: React.FC = () => (
    <div className="cb-page">
        <header className="cb-header">
            <div>
                <h2>Payment methods</h2>
                <p>Manage how you fund your projects on Allnova.</p>
            </div>
        </header>

        <TestModeNotice />

        <section className="cb-panel">
            <div className="cb-empty">
                <div className="cb-empty-icon">
                    <CreditCard size={29} strokeWidth={1.5} />
                </div>

                <h3>Saved payment methods</h3>
                <p>
                    Saving cards and other payment methods is not
                    available yet. No payment details are stored here.
                </p>

                <button
                    type="button"
                    className="cb-button"
                    disabled
                >
                    Add payment method
                </button>
            </div>
        </section>

        <section className="cb-panel cb-security">
            <ShieldCheck size={24} />
            <div>
                <h3>Payment security</h3>
                <p>
                    Never share your card details, PIN or banking
                    password through messages or project descriptions.
                </p>
            </div>
        </section>

        <Link
            to="/clients/settings/billing"
            className="cb-link"
        >
            <ChevronLeft size={16} />
            Back to billing overview
        </Link>
    </div>
);

const ClientBillingSettings: React.FC = () => {
    const user = useAuthStore(state => state.user);
    const [page, setPage] = useState(1);

    const billing = useQuery({
        queryKey: ["client-billing", user?.id, page],
        queryFn: ({ signal }) => getClientBilling(page, signal),
        enabled: Boolean(user?.id) && user?.userType === "Client",
        staleTime: 0,
        retry: false,
    });

    const data = billing.data;

    return (
        <div className="cb-page">
            <header className="cb-header">
                <div>
                    <h2>Billing overview</h2>
                    <p>
                        Track your project funding and payment activity.
                    </p>
                </div>

                <button
                    type="button"
                    className="cb-refresh"
                    onClick={() => void billing.refetch()}
                    disabled={billing.isFetching}
                    aria-label="Refresh billing information"
                >
                    <RefreshCw
                        size={17}
                        className={billing.isFetching ? "cb-spin" : ""}
                    />
                    Refresh
                </button>
            </header>

            <TestModeNotice />

            {billing.isPending ? (
                <div className="cb-panel cb-empty" role="status">
                    Loading your billing information...
                </div>
            ) : billing.isError || !data ? (
                <div className="cb-panel cb-empty" role="alert">
                    <h3>Billing information unavailable</h3>
                    <p>Your financial records could not be loaded.</p>
                    <button
                        type="button"
                        className="cb-button"
                        onClick={() => void billing.refetch()}
                    >
                        Try again
                    </button>
                </div>
            ) : (
                <>
                    <div className="cb-summary">
                        <article className="cb-metric">
                            <div className="cb-metric-icon">
                                <Wallet size={22} strokeWidth={1.7} />
                            </div>
                            <span>Verified test funding</span>
                            <strong>
                                {money(data.summary.verified_minor)}
                            </strong>
                            <small>
                                {data.summary.verified_count} verified payments
                            </small>
                        </article>

                        <article className="cb-metric">
                            <div className="cb-metric-icon cb-amber">
                                <Clock3 size={22} strokeWidth={1.7} />
                            </div>
                            <span>Pending test funding</span>
                            <strong>
                                {money(data.summary.pending_minor)}
                            </strong>
                            <small>
                                {data.summary.pending_count} pending records
                            </small>
                        </article>
                    </div>

                    <section className="cb-panel">
                        <div className="cb-section-heading">
                            <div>
                                <h3>Transaction history</h3>
                                <p>Recorded milestone funding activity.</p>
                            </div>
                            <span className="cb-count">
                                {data.transactions.count} records
                            </span>
                        </div>

                        {data.transactions.results.length ? (
                            <>
                                <div className="cb-table-scroll">
                                    <table className="cb-table">
                                        <thead>
                                            <tr>
                                                <th>Project / reference</th>
                                                <th>Date</th>
                                                <th>Amount</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.transactions.results.map(record => (
                                                <tr key={record.id}>
                                                    <td>
                                                        <strong>{record.project}</strong>
                                                        <small>{record.reference}</small>
                                                    </td>
                                                    <td>
                                                        <FreelancerDate
        value={record.created_at}
        options={{
            day: "numeric",
            month: "short",
            year: "numeric",
        }}
    />
                                                    </td>
                                                    <td>
                                                        {money(record.amount_minor, record.currency)}
                                                    </td>
                                                    <td>
                                                        <span className={`cb-status cb-${record.status}`}>
                                                            {record.status === "verified"
                                                                ? "Verified"
                                                                : "Pending"}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="cb-pagination">
                                    <button
                                        type="button"
                                        disabled={!data.transactions.previous}
                                        onClick={() => setPage(p => Math.max(1, p - 1))}
                                    >
                                        <ChevronLeft size={16} />
                                        Previous
                                    </button>

                                    <span>Page {page}</span>

                                    <button
                                        type="button"
                                        disabled={!data.transactions.next}
                                        onClick={() => setPage(p => p + 1)}
                                    >
                                        Next
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="cb-empty">
                                <div className="cb-empty-icon">
                                    <ReceiptText size={30} strokeWidth={1.5} />
                                </div>
                                <h3>No transactions yet</h3>
                                <p>
                                    Your recorded milestone funding
                                    transactions will appear here.
                                </p>
                                <Link
                                    to="/clients/projects"
                                    className="cb-button"
                                >
                                    View my projects
                                    <ArrowUpRight size={16} />
                                </Link>
                            </div>
                        )}
                    </section>
                </>
            )}

            <section className="cb-panel cb-payment-shortcut">
                <div className="cb-metric-icon">
                    <CreditCard size={22} strokeWidth={1.7} />
                </div>

                <div>
                    <h3>Payment methods</h3>
                    <p>View payment availability and security information.</p>
                </div>

                <Link
                    to="/clients/settings/billing/payment-methods"
                    className="cb-link"
                >
                    Manage <ChevronRight size={17} />
                </Link>
            </section>
        </div>
    );
};

export default ClientBillingSettings;
