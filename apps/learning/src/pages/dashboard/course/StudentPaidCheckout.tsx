import { useEffect, useRef, useState } from "react";
import { ApiError } from "../../../shared/api/client";
import {
  studentPaymentsApi,
  formatMinor,
  trustedCheckoutUrl,
  type PaymentOrder,
  type PaymentPlan,
  type PaymentAttempt,
} from "../../../shared/api/studentPayments";

interface Props {
  courseId: string;
  allowInstallments: boolean;
}

export function StudentPaidCheckout({
  courseId,
  allowInstallments,
}: Props) {
  const [order, setOrder] = useState<PaymentOrder | null>(null);
  const [plan, setPlan] = useState<PaymentPlan | null>(null);
  const [attempt, setAttempt] = useState<PaymentAttempt | null>(null);
  const [mode, setMode] = useState<PaymentPlan["mode"]>("full");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [checkoutUrl, setCheckoutUrl] = useState("");

  const active = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => active.current?.abort();
  }, []);

  async function run(
    operation: (signal: AbortSignal) => Promise<void>,
  ) {
    if (active.current) return;

    const controller = new AbortController();
    active.current = controller;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      await operation(controller.signal);
    } catch (failure) {
      if (!controller.signal.aborted) {
        setError(
          failure instanceof Error
            ? failure.message
            : "Unable to complete payment request.",
        );
      }
    } finally {
      if (active.current === controller) {
        active.current = null;
      }

      if (!controller.signal.aborted) {
        setBusy(false);
      }
    }
  }

  function prepareOrder() {
    void run(async (signal) => {
      const result = await studentPaymentsApi.createOrder(
        courseId, signal,
      );

      if (signal.aborted) return;

      try {
        const existing = await studentPaymentsApi.getPlan(
          result.id, signal,
        );

        if (!signal.aborted) {
          setPlan(existing);
          setMode(existing.mode);
        }
      } catch (failure) {
        if (!(failure instanceof ApiError) || failure.status !== 404) {
          throw failure;
        }
      }

      if (!signal.aborted) setOrder(result);
    });
  }

  function configurePlan() {
    if (!order) return;

    void run(async (signal) => {
      const result = await studentPaymentsApi.configurePlan(
        order.id, mode, signal,
      );

      if (!signal.aborted) setPlan(result);
    });
  }

  function preparePayment() {
    if (!order || !plan || plan.fully_paid) return;

    void run(async (signal) => {
      const result = await studentPaymentsApi.nextPayment(
        order.id, signal,
      );

      if (!signal.aborted) {
        setAttempt(result);
        setCheckoutUrl("");
      }
    });
  }

  function initializeCheckout() {
    if (!order || !attempt) return;

    void run(async (signal) => {
      const result = await studentPaymentsApi.checkout(
        order.id, attempt.id, signal,
      );

      if (signal.aborted) return;

      if (
        result.environment !== "test" ||
        result.attempt_id !== attempt.id ||
        result.currency !== "NGN" ||
        result.amount_minor !== attempt.amount_minor
      ) {
        throw new Error("Payment information could not be validated.");
      }

      setCheckoutUrl(
        trustedCheckoutUrl(result.authorization_url),
      );

      setNotice("Secure test checkout is ready.");
    });
  }

  function verifyPayment() {
    if (!order || !attempt) return;

    void run(async (signal) => {
      const result = await studentPaymentsApi.verify(
        order.id, attempt.id, signal,
      );

      if (signal.aborted) return;

      if (result.environment !== "test") {
        throw new Error("Unexpected payment environment.");
      }

      if (result.verification_status === "verified") {
        setPlan(result);
        setAttempt(null);
        setCheckoutUrl("");

        setNotice(
          result.fully_paid
            ? "Full test payment verified."
            : "Installment test payment verified.",
        );
      } else {
        setNotice(
          "Payment is not verified yet. Check again before paying.",
        );
      }
    });
  }

  const primary =
    "block w-full rounded-lg bg-[#7800B3] px-4 py-3 " +
    "text-center text-sm font-semibold text-white " +
    "hover:bg-[#610895] disabled:opacity-50";

  const secondary =
    "w-full rounded-lg border border-gray-200 px-4 py-2.5 " +
    "text-sm font-medium text-gray-600 hover:bg-gray-50 " +
    "disabled:opacity-50";

  return (
    <div className="mt-4 space-y-3">
      <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
        Test payments only. No real money or paid course access.
      </p>

      {!order && (
        <button
          type="button"
          disabled={busy}
          onClick={prepareOrder}
          className={primary}
        >
          Start or resume payment
        </button>
      )}

      {order && !plan && (
        <>
          <p className="text-sm font-semibold text-gray-900">
            Course price: {formatMinor(order.amount_minor)}
          </p>

          <label className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 text-sm">
            <input
              type="radio"
              checked={mode === "full"}
              disabled={busy}
              onChange={() => setMode("full")}
            />
            Full payment
          </label>

          {allowInstallments && (
            <label className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 text-sm">
              <input
                type="radio"
                checked={mode === "installments"}
                disabled={busy}
                onChange={() => setMode("installments")}
              />
              Pay in installments
            </label>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={configurePlan}
            className={primary}
          >
            Confirm payment plan
          </button>
        </>
      )}

      {plan && (
        <div className="space-y-2 rounded-xl bg-violet-50 p-4 text-sm text-violet-950">
          <p>Total: {formatMinor(plan.total_minor)}</p>
          <p>Paid: {formatMinor(plan.paid_minor)}</p>
          <p className="font-semibold">
            Outstanding: {formatMinor(plan.outstanding_minor)}
          </p>

          {plan.mode === "installments" && (
            <>
              <p>Initial payment: {formatMinor(plan.initial_minor)}</p>
              <p>Balance installment: {formatMinor(plan.balance_minor)}</p>
              <p className="text-xs">No fixed balance deadline.</p>
            </>
          )}
        </div>
      )}

      {plan && !plan.fully_paid && !attempt && (
        <button
          type="button"
          disabled={busy}
          onClick={preparePayment}
          className={primary}
        >
          Prepare {plan.paid_minor > 0 ? "balance" : "payment"}
        </button>
      )}

      {attempt && (
        <>
          <p className="text-sm font-semibold text-gray-900">
            Amount due: {formatMinor(attempt.amount_minor)}
          </p>

          {!checkoutUrl && (
            <button
              type="button"
              disabled={busy}
              onClick={initializeCheckout}
              className={primary}
            >
              {attempt.status === "pending"
                ? "Recover checkout"
                : "Prepare Paystack checkout"}
            </button>
          )}

          {checkoutUrl && (
            <a
              href={checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={primary}
            >
              Continue to Paystack
            </a>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={verifyPayment}
            className={secondary}
          >
            Verify payment
          </button>
        </>
      )}

      {plan?.fully_paid && (
        <p role="status" className="text-sm font-medium text-emerald-700">
          Test payment completed. Production course access remains disabled.
        </p>
      )}

      {busy && (
        <p role="status" className="text-sm text-gray-500">
          Processing securely...
        </p>
      )}

      {notice && (
        <p role="status" className="text-sm text-gray-700">
          {notice}
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
