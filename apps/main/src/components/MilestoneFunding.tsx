import * as React from "react";
import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, CreditCard, RefreshCw } from "lucide-react";
import {
  getTestFunding,
  startTestFunding,
  verifyTestFunding,
  safeCheckoutUrl,
  type FundingStatus,
  type TestPayment,
} from "../services/milestone-funding.service";
import { getApiErrorMessage } from "../utils/apiError";

export function MilestoneFundingStatus({
  status,
}: {
  status?: FundingStatus;
}) {
  const labels = {
    unavailable: "Online funding unavailable for this currency",
    not_started: "Test payment not initiated",
    pending: "Test payment awaiting verification",
    verified: "Test payment verified — no real funds held",
  };

  return (
    <p className="my-2 rounded-lg bg-purple-50 p-3 text-xs text-[#650b83]">
      {status ? labels[status] : "Payment status unavailable"}
    </p>
  );
}

export default function MilestoneFunding({
  milestoneId,
  currency,
  status,
  eligible,
  disabled = false,
}: {
  milestoneId: string;
  currency: string;
  status?: FundingStatus;
  eligible: boolean;
  disabled?: boolean;
}) {
  const client = useQueryClient();
  const pending = useRef(false);
  const [payment, setPayment] = useState<TestPayment | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const verified =
    status === "verified" || payment?.status === "verified";

  const url = safeCheckoutUrl(payment?.checkout_url ?? null);

  const perform = async (verify: boolean) => {
    if (pending.current || disabled || !eligible) return;

    pending.current = true;
    setBusy(true);
    setError("");

    try {
      let result: TestPayment | null;

      if (verify) {
        result = await getTestFunding(milestoneId);

        if (!result) {
          throw new Error("No test payment exists for this milestone.");
        }

        if (result.status !== "verified") {
          result = await verifyTestFunding(
            milestoneId,
            result.reference,
          );
        }
      } else {
        result = await startTestFunding(milestoneId);
      }

      setPayment(result);

      await client.invalidateQueries({
        queryKey: ["client-engagements"],
      });
    } catch (failure) {
      setError(getApiErrorMessage(
        failure,
        "Could not confirm the test payment. Please retry.",
      ));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };

  if (currency !== "NGN" || status === "unavailable") {
    return (
      <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50 p-4 text-sm">
        <p className="font-semibold">Online payment unavailable</p>
        <p className="mt-1">
          Checkout currently supports NGN test payments only.
        </p>
      </div>
    );
  }

  return (
    <section className="mt-4 space-y-3 rounded-xl border border-purple-100 bg-[#faf7fc] p-4">
      <div className="flex items-center gap-2 font-semibold text-[#650b83]">
        <ShieldCheck size={19}/>
        Milestone payment · Test mode
      </div>

      <MilestoneFundingStatus
        status={verified ? "verified" : payment?.status ?? status}
      />

      <p className="text-xs leading-relaxed text-gray-600">
        Test checkout does not hold real money, release funds
        or credit a withdrawable balance.
      </p>

      {eligible && !verified && (
        <div className="flex flex-wrap gap-2">
          {!url && (
            <button type="button"
              disabled={disabled || busy}
              onClick={() => void perform(false)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#650b83] px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
              <CreditCard size={16}/>
              {busy ? "Processing..." : "Open test checkout"}
            </button>
          )}

          {url && (
            <a href={url} target="_blank" rel="noopener noreferrer"
              className="rounded-lg bg-[#650b83] px-4 py-2 text-sm font-medium text-white">
              Continue to Paystack test checkout
            </a>
          )}

          <button type="button"
            disabled={disabled || busy}
            onClick={() => void perform(true)}
            className="inline-flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm disabled:opacity-50">
            <RefreshCw size={15}/>
            Verify test payment
          </button>
        </div>
      )}

      {payment?.checkout_url && !url && !verified && (
        <p role="alert" className="text-xs text-red-600">
          Unrecognised checkout URL. Payment link blocked.
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600">{error}</p>
      )}
    </section>
  );
}
