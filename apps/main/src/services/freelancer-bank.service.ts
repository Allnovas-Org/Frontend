import { api } from "../lib/axios";

export interface NigerianBank {
  code: string;
  name: string;
}

export interface BankDirectory {
  banks: NigerianBank[];
  currency: "NGN";
  environment: "test";
}

export interface BankResolution {
  account_name: string;
  account_last_four: string;
  bank_code: string;
  environment: "test";
  ownership_verified: false;
  withdrawals_enabled: false;
}

export async function getNigerianBanks(
  signal?: AbortSignal
): Promise<BankDirectory> {
  const response = await api.get(
    "/freelance/finance/banks/",
    { signal }
  );

  return response.data;
}

export async function resolveBankAccount(
  bankCode: string,
  accountNumber: string
): Promise<BankResolution> {
  const response = await api.post(
    "/freelance/finance/banks/verify/",
    {
      bank_code: bankCode,
      account_number: accountNumber,
    }
  );

  return response.data;
}
