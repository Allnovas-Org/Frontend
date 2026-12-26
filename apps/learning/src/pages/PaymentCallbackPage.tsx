import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  studentPaymentsApi,
  formatMinor,
  type PaymentPlan,
} from "../shared/api/studentPayments";

export function PaymentCallbackPage() {
  const [params] = useSearchParams();

  const references = params.getAll("reference");
  const alternatives = params.getAll("trxref");

  const reference = references[0] || alternatives[0] || "";

  const valid =
    references.length <= 1 &&
    alternatives.length <= 1 &&
    (!references.length ||
      !alternatives.length ||
      references[0] === alternatives[0]) &&
    /^[A-Za-z0-9.=-]{1,100}$/.test(reference);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [plan, setPlan] = useState<PaymentPlan | null>(null);

  const active = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => active.current?.abort();
  }, []);

  async function verify() {
    if (!valid || active.current) return;

    const controller = new AbortController();
    active.current = controller;

    setBusy(true);
    setError("");
    setNotice("");
    setPlan(null);

    try {
      const result = await studentPaymentsApi.verifyCallback(
        reference, controller.signal,
      );

      if (controller.signal.aborted) return;

      if (result.environment !== "test") {
        throw new Error("Unexpected payment environment.");
      }

      if (result.verification_status === "verified") {
        setPlan(result);
        setNotice(
          result.fully_paid
            ? "Full test payment verified."
            : "Installment test payment verified.",
        );
      } else {
        setNotice(
          "Payment is not verified yet. Check again before making another payment.",
        );
      }
    } catch (failure) {
      if (!controller.signal.aborted) {
        setError(
          failure instanceof Error
            ? failure.message
            : "Unable to verify payment.",
        );
      }
    } finally {
      active.current = null;

      if (!controller.signal.aborted) {
        setBusy(false);
      }
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-5">
      <section className="w-full max-w-lg space-y-5 rounded-2xl border border-gray-200 bg-white p-7 shadow-sm">
        <p className="text-sm font-semibold text-[#7800B3]">
          Allnova Learning
        </p>

        <h1 className="text-2xl font-semibold text-gray-900">
          Payment verification
        </h1>

        <p className="text-sm text-gray-600">
          Confirm your payment securely before continuing.
          Returning from checkout does not automatically mean
          that your payment succeeded.
        </p>

        <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
          Test mode only. No real funds or paid course access.
        </p>

        {!valid && (
          <p role="alert" className="text-sm text-red-600">
            Invalid or missing payment reference.
          </p>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        {notice && (
          <p role="status" className="rounded-lg bg-purple-50 p-3 text-sm text-purple-800">
            {notice}
          </p>
        )}

        {plan && (
          <div className="space-y-3 rounded-lg border border-gray-200 p-4 text-sm">
            <p className="font-semibold">{plan.course_title}</p>

            <div className="flex justify-between">
              <span>Verified test amount</span>
              <strong>{formatMinor(plan.paid_minor)}</strong>
            </div>

            <div className="flex justify-between">
              <span>Outstanding balance</span>
              <strong>{formatMinor(plan.outstanding_minor)}</strong>
            </div>
          </div>
        )}

        <button
          type="button"
          disabled={!valid || busy}
          onClick={verify}
          className="w-full rounded-lg bg-[#7800B3] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Verifying..." : plan ? "Verify again" : "Verify payment"}
        </button>

        {plan && (
          <Link
            to={`/dashboard/course?id=${encodeURIComponent(plan.course_id)}`}
            className="block rounded-lg border border-gray-200 p-3 text-center text-sm font-medium text-[#7800B3]"
          >
            Return to course
          </Link>
        )}

        <Link
          to="/dashboard/earning"
          className="block text-center text-sm text-gray-600"
        >
          View payment history
        </Link>
      </section>
    </main>
  );
}
