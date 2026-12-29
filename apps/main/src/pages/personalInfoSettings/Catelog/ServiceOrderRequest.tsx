import * as React from "react";
import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  requestServiceOrder,
  type CatalogueService,
  type CatalogueTier,
} from "../../../services/catalogue.service";
import { getApiErrorMessage } from "../../../utils/apiError";

export default function ServiceOrderRequest({
  service, tier, onClose,
}: {
  service: CatalogueService;
  tier: CatalogueTier;
  onClose: () => void;
}) {
  const client = useQueryClient();
  const [brief, setBrief] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const pending = useRef(false);
  const attempt = useRef<{ brief: string; key: string } | null>(null);

  const submit = async () => {
    if (pending.current || !confirmed || !brief.trim()) return;

    if (!["Basic", "Standard", "Premium"].includes(tier.tier)) return;

    pending.current = true;
    setBusy(true);
    setError("");

    try {
      const text = brief.trim();

      if (!attempt.current || attempt.current.brief !== text) {
        attempt.current = {
          brief: text,
          key: crypto.randomUUID(),
        };
      }

      const result = await requestServiceOrder(service.id, {
        request_key: attempt.current.key,
        tier: tier.tier as "Basic" | "Standard" | "Premium",
        expected_price: tier.price,
        expected_updated_at: service.updated_at,
        brief: text,
      });

      if (!result.id) throw new Error("Could not confirm order.");

      setSuccess(true);
      await client.invalidateQueries({ queryKey: ["service-orders"] });
    } catch (failure) {
      setError(getApiErrorMessage(
        failure,
        "Could not confirm your request. Retry before creating another.",
      ));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };

  return (
    <section className="my-5 space-y-4 rounded-2xl border border-purple-100 bg-[#faf7fc] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-[#650b83]">
          {success ? "Service requested" : "Review your service request"}
        </h3>
        <button type="button" disabled={busy} onClick={onClose}
          className="text-sm underline">Close</button>
      </div>

      <div className="rounded-xl border bg-white p-4">
        <p className="font-medium">{service.title}</p>
        <div className="mt-2 flex flex-wrap justify-between gap-3">
          <span>{tier.tier} · {tier.deliveryTime}</span>
          <span className="font-bold text-[#650b83]">USD {tier.price}</span>
        </div>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-gray-600">
          {tier.features.map((feature, i) => <li key={i}>{feature}</li>)}
        </ul>
      </div>

      {success ? (
        <div role="status" className="space-y-2 text-sm">
          <p>Your request has been sent to the freelancer.</p>
          <p>Manage it under Service orders. No payment has been taken.</p>
        </div>
      ) : (
        <>
          <div className="rounded-xl bg-white p-4 text-sm">
            <p className="font-semibold">Seller requirements</p>
            <p className="mt-2 whitespace-pre-wrap">
              {service.requirements.general}
            </p>
            {service.requirements.specific.map((item, i) => (
              <p className="mt-2" key={i}>
                {item.label}{item.required ? " (required)" : ""}
              </p>
            ))}
            {service.requirements.additional && (
              <p className="mt-2">{service.requirements.additional}</p>
            )}
          </div>

          <label className="block text-sm font-medium">
            Your project brief and answers to the seller's requirements
            <textarea
              rows={6}
              value={brief}
              maxLength={10000}
              disabled={busy}
              onChange={event => setBrief(event.target.value)}
              placeholder="Describe what you need and answer the seller's questions."
              className="mt-2 w-full rounded-xl border border-gray-300 p-3"
            />
          </label>

          <label className="flex items-start gap-3 text-sm text-gray-700">
            <input type="checkbox" checked={confirmed} disabled={busy}
              onChange={event => setConfirmed(event.target.checked)}
              className="mt-1 accent-[#650b83]"/>
            <span>
              I agree to the USD price and selected package. The seller
              must accept this request before a contract is created.
              Payment is handled separately.
            </span>
          </label>

          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

          <button type="button"
            disabled={busy || !confirmed || !brief.trim()}
            onClick={() => void submit()}
            className="rounded-xl bg-[#650b83] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">
            {busy ? "Sending..." : "Confirm service request"}
          </button>
        </>
      )}
    </section>
  );
}
