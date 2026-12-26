import { apiRequest } from "./client";

const base = "/api/v1/learning/";

export interface PaymentOrder {
  id: string;
  course_id: string;
  course_title: string;
  currency: "NGN";
  amount_minor: number;
  amount: string;
  status: string;
}

export interface PaymentPlan extends PaymentOrder {
  mode: "full" | "installments";
  total_minor: number;
  initial_minor: number;
  balance_minor: number;
  paid_minor: number;
  outstanding_minor: number;
  fully_paid: boolean;
}

export interface PaymentAttempt {
  id: string;
  order_id: string;
  stage: "full" | "initial" | "balance";
  amount_minor: number;
  currency: "NGN";
  status: string;
}

interface CheckoutResult {
  attempt_id: string;
  authorization_url: string;
  environment: string;
  amount_minor: number;
  currency: string;
}

interface VerificationResult extends PaymentPlan {
  verification_status: string;
  environment: string;
}

const segment = encodeURIComponent;

async function read<T>(path: string, signal?: AbortSignal) {
  return apiRequest<T>(base + path, {
    includeCookies: true,
    signal,
  });
}

async function write<T>(
  path: string,
  method: "POST" | "PUT",
  body: unknown,
  signal?: AbortSignal,
) {
  const csrf = await read<{ csrfToken?: string; csrf_token?: string }>(
    "session/csrf/",
    signal,
  );

  const token = csrf.csrfToken || csrf.csrf_token;

  if (!token) {
    throw new Error("Unable to establish a secure payment session.");
  }

  return apiRequest<T>(base + path, {
    method,
    body,
    csrfToken: token,
    includeCookies: true,
    signal,
  });
}

function orderPath(id: string) {
  return `student/payments/${segment(id)}/`;
}

export interface PaymentHistory {
  count: number;
  next: string | null;
  previous: string | null;
  results: PaymentOrder[];
}

export const studentPaymentsApi = {
  verifyCallback(reference: string, signal?: AbortSignal) {
    return write<VerificationResult>(
      "student/payments/callback/",
      "POST", { reference }, signal,
    );
  },

  list(page = 1, signal?: AbortSignal) {
    return read<PaymentHistory>(
      `student/payments/?page=${page}`, signal,
    );
  },

  getOrder(orderId: string, signal?: AbortSignal) {
    return read<PaymentOrder>(
      orderPath(orderId), signal,
    );
  },

  createOrder(courseId: string, signal?: AbortSignal) {
    return write<PaymentOrder>(
      `student/courses/${segment(courseId)}/payment-order/`,
      "POST", {}, signal,
    );
  },

  getPlan(orderId: string, signal?: AbortSignal) {
    return read<PaymentPlan>(
      orderPath(orderId) + "plan/", signal,
    );
  },

  configurePlan(
    orderId: string,
    mode: PaymentPlan["mode"],
    signal?: AbortSignal,
  ) {
    return write<PaymentPlan>(
      orderPath(orderId) + "plan/",
      "PUT", { mode }, signal,
    );
  },

  nextPayment(orderId: string, signal?: AbortSignal) {
    return write<PaymentAttempt>(
      orderPath(orderId) + "next-payment/",
      "POST", {}, signal,
    );
  },

  checkout(
    orderId: string,
    attemptId: string,
    signal?: AbortSignal,
  ) {
    return write<CheckoutResult>(
      orderPath(orderId) +
        `attempts/${segment(attemptId)}/checkout/`,
      "POST", {}, signal,
    );
  },

  verify(
    orderId: string,
    attemptId: string,
    signal?: AbortSignal,
  ) {
    return write<VerificationResult>(
      orderPath(orderId) +
        `attempts/${segment(attemptId)}/verify/`,
      "POST", {}, signal,
    );
  },
};

export function formatMinor(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(amount / 100);
}

export function trustedCheckoutUrl(value: string) {
  const url = new URL(value);

  if (
    url.origin !== "https://checkout.paystack.com" ||
    url.username ||
    url.password ||
    url.hash ||
    url.pathname === "/"
  ) {
    throw new Error("Invalid payment checkout address.");
  }

  return url.href;
}
