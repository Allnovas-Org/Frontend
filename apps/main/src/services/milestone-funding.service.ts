import { api } from "../lib/axios";

export type FundingStatus =
  | "unavailable"
  | "not_started"
  | "pending"
  | "verified";

export interface TestPayment {
  id: string;
  milestone_id: string;
  reference: string;
  amount_minor: string;
  currency: "NGN";
  environment: "test";
  status: "pending" | "verified";
  checkout_url: string | null;
  withdrawable: false;
}

export function safeCheckoutUrl(value: string | null) {
  if (!value) return null;

  try {
    const url = new URL(value);

    return url.protocol === "https:" &&
      url.hostname === "checkout.paystack.com" &&
      !url.username && !url.password && !url.port
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function validatePayment(
  payment: TestPayment,
  milestoneId: string,
): TestPayment {
  if (
    payment.milestone_id !== milestoneId ||
    payment.currency !== "NGN" ||
    payment.environment !== "test" ||
    payment.withdrawable !== false ||
    !["pending", "verified"].includes(payment.status) ||
    !payment.reference ||
    !/^[1-9]\d*$/.test(payment.amount_minor)
  ) {
    throw new Error("Unexpected test payment response.");
  }

  return payment;
}

const fundingUrl = (id: string) =>
  `/freelance/finance/milestones/${encodeURIComponent(id)}/funding/`;

export async function getTestFunding(id: string) {
  const { data } = await api.get<{
    payment: TestPayment | null;
    environment: string;
  }>(fundingUrl(id));

  if (data.environment !== "test") {
    throw new Error("Unexpected payment environment.");
  }

  return data.payment ? validatePayment(data.payment, id) : null;
}

export async function startTestFunding(id: string) {
  const { data } = await api.post<TestPayment>(fundingUrl(id), {});

  return validatePayment(data, id);
}

export async function verifyTestFunding(
  id: string,
  reference: string,
) {
  const { data } = await api.post<TestPayment>(
    `/freelance/finance/payments/${encodeURIComponent(reference)}/verify/`,
    {},
  );

  const payment = validatePayment(data, id);

  if (payment.reference !== reference) {
    throw new Error("Payment reference mismatch.");
  }

  return payment;
}
