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
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const questions = service.requirements.specific || [];
  const complete = questions.every((item, index) =>
    !item.required || Boolean(answers[index]?.trim()));
  const combinedBrief = [
    brief.trim(),
    ...questions.map((item, index) =>
      answers[index]?.trim()
        ? `${item.label}\n${answers[index].trim()}`
        : ""
    ).filter(Boolean)
  ].filter(Boolean).join("\n\n");
  const ready = complete && Boolean(brief.trim()) && combinedBrief.length <= 10000;
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const pending = useRef(false);
  const attempt = useRef<{ brief: string; key: string } | null>(null);

  const submit = async () => {
    if (pending.current || !confirmed || !ready) return;

    if (!["Basic", "Standard", "Premium"].includes(tier.tier)) return;

    pending.current = true;
    setBusy(true);
    setError("");

    try {
      const text = combinedBrief;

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
    <section className="nova-request-screen space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-[#650b83]">
          {success ? "Service requested" : "Review your service request"}
        </h3>
        <button type="button" disabled={busy} onClick={onClose}
          className="text-sm underline">Back to service</button>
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
          <div className="nova-request-fields">
            <h3>Tell us about your project</h3>
            {(service.requirements.general || service.requirements.additional) && (
              <details className="nova-request-guidance">
                <summary>Read the seller's instructions</summary>
                <p>{service.requirements.general}</p>
                <p>{service.requirements.additional}</p>
              </details>
            )}
            <label>
              Project overview <small>Required</small>
              <textarea rows={4} value={brief} maxLength={10000}
                disabled={busy}
                onChange={event => setBrief(event.target.value)}
                placeholder="Describe your project and expected outcome."/>
            </label>
            {questions.map((item, index) => (
              <label key={index}>
                {item.label}
                <small>{item.required ? "Required" : "Optional"}</small>
                <textarea rows={2} value={answers[index] || ""}
                  maxLength={10000} disabled={busy}
                  aria-required={item.required}
                  onChange={event => setAnswers(previous => ({
                    ...previous, [index]: event.target.value
                  }))}
                  placeholder="Enter your answer"/>
              </label>
            ))}
            <p className="nova-request-length">
              {combinedBrief.length.toLocaleString()} / 10,000 characters
            </p>
            {combinedBrief.length > 10000 && (
              <p role="alert">Please shorten your answers before submitting.</p>
            )}
          </div>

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
            disabled={busy || !confirmed || !ready}
            onClick={() => void submit()}
            className="rounded-xl bg-[#650b83] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">
            {busy ? "Sending..." : "Confirm service request"}
          </button>
        </>
      )}
    </section>
  );
}
