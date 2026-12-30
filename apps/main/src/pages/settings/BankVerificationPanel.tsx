import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import React, { useState } from "react";
import {
  getNigerianBanks,
  resolveBankAccount,
  type NigerianBank,
  type BankResolution,
} from "../../services/freelancer-bank.service";

import "./bank-verification.css";

export default function BankVerificationPanel() {
  const [banks, setBanks] = useState<NigerianBank[]>([]);
  const [bank, setBank] = useState("");
  const [account, setAccount] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<BankResolution | null>(null);

  async function loadBanks() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await getNigerianBanks();
      setBanks(response.banks);

      if (!response.banks.length) {
        setError("No banks are currently available.");
      }
    } catch {
      setError(
        "Bank verification is not available yet. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  }

  async function verify(event: React.FormEvent) {
    event.preventDefault();

    if (!bank || !/^[0-9]{10}$/.test(account)) {
      setError("Select a bank and enter a valid 10-digit account number.");
      return;
    }

    setVerifying(true);
    setError("");
    setResult(null);

    try {
      const response = await resolveBankAccount(bank, account);
      setResult(response);
      setAccount("");
    } catch {
      setError(
        "Unable to resolve this account. Check your details or try again later."
      );
    } finally {
      setVerifying(false);
    }
  }

  return (
    <section className="nova-bank-panel">
      <div className="nova-bank-heading">
        <div>
          <span className="nova-bank-eyebrow">PAYOUT SETUP</span>
          <h3>Bank account verification</h3>
          <p>Resolve Nigerian bank account details securely.</p>
        </div>
        <span className="nova-bank-test">Test mode</span>
      </div>

      <div className="nova-bank-notice">
        This is a test environment. Use test account details only.
        No money will be transferred and your bank details will not
        be saved as a payout account.
      </div>

      {!banks.length ? (
        <button
          type="button"
          className="nova-bank-primary"
          disabled={loading}
          onClick={loadBanks}
        >
          {loading ? "Loading banks..." : "Set up bank account"}
        </button>
      ) : (
        <form onSubmit={verify}>
          <label htmlFor="nova-bank-select">Bank name</label>
          <AllnovaPremiumSelect
            id="nova-bank-select"
            value={bank}
            disabled={verifying}
            required
            onChange={(event) => {
              setBank(event.target.value);
              setResult(null);
              setError("");
            }}
          >
            <option value="">Select your bank</option>
            {banks.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name}
              </option>
            ))}
          </AllnovaPremiumSelect>

          <label htmlFor="nova-bank-number">Account number</label>
          <input
            id="nova-bank-number"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={10}
            disabled={verifying}
            value={account}
            required
            placeholder="Enter 10-digit account number"
            onChange={(event) => {
              setAccount(
                event.target.value.replace(/\D/g, "").slice(0, 10)
              );
              setResult(null);
              setError("");
            }}
          />

          <button
            type="submit"
            className="nova-bank-primary"
            disabled={verifying || !bank || account.length !== 10}
          >
            {verifying ? "Verifying account..." : "Verify account"}
          </button>
        </form>
      )}

      {error && (
        <div className="nova-bank-error" role="alert">
          {error}
        </div>
      )}

      {result && (
        <div className="nova-bank-result" role="status">
          <span>Test account resolved</span>
          <strong>{result.account_name}</strong>
          <p>Account ending in {result.account_last_four}</p>
          <small>
            Account ownership has not been verified.
            Withdrawals remain unavailable.
          </small>
        </div>
      )}
    </section>
  );
}
