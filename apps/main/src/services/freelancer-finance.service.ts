import { api } from "../lib/axios";

export interface Wallet {
  id: string;
  currency: string;
  balances_minor: {
    available: string;
    pending: string;
    reserved: string;
  };
}

export interface FinanceCapabilities {
  payments: boolean;
  withdrawals: boolean;
  bank_verification: boolean;
  saved_payment_methods: boolean;
}

export interface WalletResponse {
  wallets: Wallet[];
  capabilities: FinanceCapabilities;
}

export interface LedgerEntry {
  id: string;
  operation_id: string;
  currency: string;
  bucket: string;
  kind: string;
  amount_minor: string;
  description: string;
  created_at: string;
}

export interface TransactionResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: LedgerEntry[];
}

export async function getWallets(signal?: AbortSignal) {
  const response = await api.get<WalletResponse>(
    "/freelance/finance/wallets/",
    { signal }
  );
  return response.data;
}

export async function getTransactions(
  currency: string,
  page: number,
  signal?: AbortSignal
) {
  const response = await api.get<TransactionResponse>(
    "/freelance/finance/transactions/",
    {
      params: { currency, page, page_size: 20 },
      signal,
    }
  );
  return response.data;
}

export function formatMoney(
  minor: string,
  currency: string
) {
  if (!/^-?\d+$/.test(minor)) return "Unavailable";

  const negative = minor.startsWith("-");
  const digits = minor.replace(/^-/, "").padStart(3, "0");
  const whole = digits.slice(0, -2);
  const fraction = digits.slice(-2);

  const symbol =
    currency === "NGN" ? "₦" :
    currency === "USD" ? "$" : currency + " ";

  return (
    (negative ? "−" : "") +
    symbol +
    whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",") +
    "." + fraction
  );
}
