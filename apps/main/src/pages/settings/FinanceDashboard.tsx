import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import BankVerificationPanel from "./BankVerificationPanel";
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  AccountBalanceWalletOutlined,
  AccountBalanceOutlined,
  CreditCardOutlined,
  ReceiptLongOutlined,
  LockOutlined,
  ScheduleOutlined,
  ArrowOutward,
  Refresh,
  ChevronLeft,
  ChevronRight,
  ShieldOutlined,
} from "@mui/icons-material";

import {
  getWallets,
  getTransactions,
  formatMoney,
} from "../../services/freelancer-finance.service";

import { useAuthStore } from "../../store/useAuthStore";
import { FreelancerDate } from "../../preferences/FreelancerPreferences";

import "./finance-premium.css";

type FinanceMode = "billing" | "withdraw" | "methods";

const labels: Record<string, string> = {
  funding: "Verified funding",
  release: "Milestone release",
  withdrawal_reserve: "Withdrawal reservation",
  withdrawal_paid: "Withdrawal paid",
  withdrawal_reversal: "Withdrawal reversal",
  refund: "Refund",
  fee: "Service fee",
};

export default function FinanceDashboard({
  mode = "billing",
}: {
  mode?: FinanceMode;
}) {
  const user = useAuthStore((state) => state.user);
  const [currency, setCurrency] = useState("NGN");
  const [page, setPage] = useState(1);

  const enabled =
    Boolean(user?.id) &&
    user?.userType === "Freelancer";

  const wallets = useQuery({
    queryKey: ["freelance-wallets", user?.id],
    queryFn: ({ signal }) => getWallets(signal),
    enabled,
    retry: false,
  });

  const transactions = useQuery({
    queryKey: [
      "freelance-transactions",
      user?.id,
      currency,
      page,
    ],
    queryFn: ({ signal }) =>
      getTransactions(currency, page, signal),
    enabled: enabled && mode === "billing",
    retry: false,
  });

  const wallet = wallets.data?.wallets.find(
    (item) => item.currency === currency
  );

  const capabilities = wallets.data?.capabilities;

  const balances = [
    {
      title: "Available balance",
      key: "available" as const,
      icon: AccountBalanceWalletOutlined,
      description: "Released earnings",
    },
    {
      title: "Pending balance",
      key: "pending" as const,
      icon: ScheduleOutlined,
      description: "Funds awaiting release",
    },
    {
      title: "Reserved balance",
      key: "reserved" as const,
      icon: LockOutlined,
      description: "Funds reserved for transfers",
    },
  ];

  const heading =
    mode === "withdraw" ? "Withdrawals" :
    mode === "methods" ? "Payment methods" :
    "Billing & payments";

  return (
    <div className="nova-finance">
      <header className="nf-header">
        <div>
          <span className="nf-eyebrow">FINANCIAL CENTRE</span>
          <h2>{heading}</h2>
          <p>
            Manage your earnings, financial activity
            and payment preferences.
          </p>
        </div>
        <button
          className="nf-icon-button"
          type="button"
          aria-label="Refresh financial information"
          disabled={wallets.isFetching}
          onClick={() => {
            void wallets.refetch();
            if (mode === "billing") {
              void transactions.refetch();
            }
          }}
        >
          <Refresh fontSize="small" />
        </button>
      </header>

      <div className="nf-tabs">
        <Link
          className={mode === "billing" ? "active" : ""}
          to="/settings/billing"
        >
          Overview
        </Link>
        <Link
          className={mode === "methods" ? "active" : ""}
          to="/settings/billing/payment-methods"
        >
          Payment methods
        </Link>
        <Link
          className={mode === "withdraw" ? "active" : ""}
          to="/settings/withdraw"
        >
          Withdrawals
        </Link>
      </div>

      {wallets.isError && (
        <div className="nf-notice" role="alert">
          Financial information could not be loaded.
          Please refresh and try again.
        </div>
      )}

      {mode !== "methods" && (
        <>
          <div className="nf-section-heading">
            <div>
              <h3>Your wallet</h3>
              <p>Balances are maintained separately by currency.</p>
            </div>
            <AllnovaPremiumSelect
              aria-label="Wallet currency"
              value={currency}
              onChange={(event) => {
                setCurrency(event.target.value);
                setPage(1);
              }}
            >
              <option value="NGN">NGN — Naira</option>
              <option value="USD">USD — Dollar</option>
            </AllnovaPremiumSelect>
          </div>

          <div className="nf-balances">
            {balances.map((item, index) => (
              <div
                key={item.key}
                className={
                  "nf-balance " +
                  (index === 0 ? "nf-primary" : "")
                }
              >
                <div className="nf-balance-top">
                  <item.icon fontSize="small" />
                  <span>{currency}</span>
                </div>
                <p>{item.title}</p>
                <strong>
                  {wallets.isPending ? "Loading…" :
                    wallets.isError ? "Unavailable" :
                    wallet
                      ? formatMoney(
                          wallet.balances_minor[item.key],
                          currency
                        )
                      : "—"}
                </strong>
                <small>{item.description}</small>
              </div>
            ))}
          </div>

          {wallets.isSuccess && !wallet && (
            <p className="nf-muted">
              No {currency} wallet has been created
              for your account yet.
            </p>
          )}
        </>
      )}

      {mode === "billing" && (
        <>
          <div className="nf-actions">
            <Link to="/settings/withdraw">
              <AccountBalanceOutlined />
              <div>
                <strong>Withdraw earnings</strong>
                <small>Manage your payouts</small>
              </div>
              <ArrowOutward fontSize="small" />
            </Link>
            <Link to="/settings/billing/payment-methods">
              <CreditCardOutlined />
              <div>
                <strong>Payment methods</strong>
                <small>Manage billing options</small>
              </div>
              <ArrowOutward fontSize="small" />
            </Link>
          </div>

          <section className="nf-panel">
            <div className="nf-section-heading">
              <div>
                <h3>Transaction history</h3>
                <p>Your recorded financial activity.</p>
              </div>
              <ReceiptLongOutlined />
            </div>

            {transactions.isPending ? (
              <p className="nf-empty">Loading transactions…</p>
            ) : transactions.isError ? (
              <p className="nf-empty" role="alert">
                Transaction history could not be loaded.
              </p>
            ) : transactions.data?.results.length ? (
              <>
                <div className="nf-table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Transaction</th>
                        <th>Balance</th>
                        <th>Date</th>
                        <th>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.data.results.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <strong>
                              {labels[item.kind] || item.kind}
                            </strong>
                            <small>{item.description}</small>
                          </td>
                          <td>
                            <span className="nf-bucket">
                              {item.bucket}
                            </span>
                          </td>
                          <td>
                            <FreelancerDate value={item.created_at} />
                          </td>
                          <td className={
                            item.amount_minor.startsWith("-")
                              ? "nf-debit" : "nf-credit"
                          }>
                            {formatMoney(
                              item.amount_minor,
                              item.currency
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="nf-pagination">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    aria-label="Previous page"
                  >
                    <ChevronLeft />
                  </button>
                  <span>Page {page}</span>
                  <button
                    disabled={!transactions.data.next}
                    onClick={() => setPage((p) => p + 1)}
                    aria-label="Next page"
                  >
                    <ChevronRight />
                  </button>
                </div>
              </>
            ) : (
              <div className="nf-empty">
                <ReceiptLongOutlined />
                <h4>No transactions yet</h4>
                <p>Recorded financial activity will appear here.</p>
              </div>
            )}
          </section>
        </>
      )}

      {mode === "withdraw" && <BankVerificationPanel />}

      {mode === "withdraw" && (
        <section className="nf-panel">
          <h3>Payout account</h3>
          <div className="nf-empty">
            <AccountBalanceOutlined />
            <h4>Bank account verification</h4>
            <p>
              {capabilities?.bank_verification
                ? "Bank account management is not yet available in this interface."
                : "Bank verification and payouts are not currently enabled."}
            </p>

          </div>
          <div className="nf-notice">
            Withdrawals require verified payout accounts
            and confirmed available funds.
          </div>
        </section>
      )}

      {mode === "methods" && (
        <section className="nf-panel">
          <h3>Saved payment methods</h3>
          <div className="nf-empty">
            <CreditCardOutlined />
            <h4>Payment method management</h4>
            <p>
              Secure payment method registration is
              not currently enabled.
            </p>
            <button className="nf-button" disabled>
              Add payment method
            </button>
          </div>
        </section>
      )}

      <div className="nf-security">
        <ShieldOutlined fontSize="small" />
        <p>
          Your financial information is account-specific.
          Project completion alone does not create a
          withdrawable balance.
        </p>
      </div>
    </div>
  );
}
