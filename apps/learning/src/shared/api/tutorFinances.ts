import { apiRequest } from "./client";

const base = "/api/v1/learning/tutor/";

export interface TutorMonthlyEarnings {
  month: string;
  earnings_minor: number;
  gross_sales_minor: number;
  commission_minor: number;
  transaction_count: number;
}

export interface TutorEarnings {
  monthly_history?: TutorMonthlyEarnings[];
  environment: string;
  currency: string;
  total_earnings_minor: number;
  monthly_earnings_minor: number;
  gross_sales_minor: number;
  commission_minor: number;
  purchase_count: number;
  transaction_count: number;
  completed_purchase_count: number;
  withdrawable_minor: number;
  test_balance_minor: number;
  withdrawals_enabled: boolean;
  current_commission_bps: number;
}

export interface TutorTransaction {
  id: string;
  course_title: string;
  stage: string;
  status: string;
  gross_minor: number;
  earnings_minor: number;
  verified_at: string;
}

export interface WithdrawalSummary {
  environment: string;
  currency: string;
  withdrawable_minor: number;
  minimum_withdrawal_minor: number;
  withdrawal_fee_bps: number;
  withdrawals_enabled: boolean;
  test_earnings_withdrawable: boolean;
}

export interface WithdrawalRecord {
  id: string;
  amount_minor: number;
  fee_minor: number;
  net_minor: number;
  status: string;
  created_at: string;
}

export interface WithdrawalQuote {
  amount_minor: number;
  fee_minor: number;
  net_minor: number;
  eligible: boolean;
  withdrawals_enabled: boolean;
}

export interface FinancialPage<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

async function read<T>(
  path: string,
  signal?: AbortSignal,
) {
  return apiRequest<T>(base + path, {
    includeCookies: true,
    signal,
  });
}

export const tutorFinancesApi = {
  earnings(signal?: AbortSignal) {
    return read<TutorEarnings>("earnings/", signal);
  },

  transactions(page = 1, signal?: AbortSignal) {
    return read<FinancialPage<TutorTransaction>>(
      `earnings/transactions/?page=${page}`,
      signal,
    );
  },

  withdrawalSummary(signal?: AbortSignal) {
    return read<WithdrawalSummary>(
      "withdrawals/summary/", signal,
    );
  },

  withdrawals(page = 1, signal?: AbortSignal) {
    return read<FinancialPage<WithdrawalRecord>>(
      `withdrawals/?page=${page}`, signal,
    );
  },

  async quote(amountMinor: number, signal?: AbortSignal) {
    const csrf = await apiRequest<{ csrf_token: string }>(
      "/api/v1/learning/session/csrf/",
      { includeCookies: true, signal },
    );

    if (!csrf.csrf_token) {
      throw new Error("Secure session unavailable.");
    }

    return apiRequest<WithdrawalQuote>(
      base + "withdrawals/quote/",
      {
        method: "POST",
        body: { amount_minor: amountMinor },
        csrfToken: csrf.csrf_token,
        includeCookies: true,
        signal,
      },
    );
  },
};
