import React from "react";
import { Check, Clock, Package } from "lucide-react";
import type { CatalogueTier } from "../../../services/catalogue.service";

interface PricingTableProps {
  tiers: CatalogueTier[];
  onOrder?: (tier: CatalogueTier) => void;
}

const PricingTable = ({ tiers, onOrder }: PricingTableProps) => {
  if (!tiers.length) {
    return (
      <p className="rounded-xl border p-5 text-sm text-gray-500">
        No service packages have been configured.
      </p>
    );
  }

  return (
    <section className="my-6">
      <h3 className="mb-2 text-lg font-semibold">
        Service packages
      </h3>
      <p className="mb-5 text-sm text-gray-500">
        Compare pricing, delivery timelines and included deliverables.
      </p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {tiers.map(tier => {
          const price = Number(tier.price);
          const validPrice =
            Boolean(tier.price.trim()) &&
            Number.isFinite(price) &&
            price > 0;

          const ready = validPrice &&
            Boolean(tier.deliveryTime.trim());

          return (
            <article key={tier.tier}
              className="flex min-w-0 flex-col rounded-2xl border border-gray-200 p-5">

              <div className="mb-4 flex items-center gap-2 text-[#650b83]">
                <Package size={19}/>
                <h4 className="text-sm font-semibold">
                  {tier.tier}
                </h4>
              </div>

              <p className="text-2xl font-semibold">
                {validPrice
                  ? new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: "USD",
                    }).format(price)
                  : "Price not set"}
              </p>

              <div className="my-4 flex items-center gap-2 text-sm text-gray-500">
                <Clock size={16}/>
                {tier.deliveryTime || "Delivery not set"}
              </div>

              <div className="mb-5 flex-1 border-t border-gray-200 pt-4">
                <p className="mb-3 text-sm font-medium">
                  What's included
                </p>

                {tier.features.filter(Boolean).length ? (
                  <ul className="space-y-3">
                    {tier.features.filter(Boolean).map((feature, index) => (
                      <li key={index}
                        className="flex items-start gap-2 text-sm leading-relaxed">
                        <Check size={16}
                          className="mt-0.5 shrink-0 text-green-600"/>
                        <span className="break-words">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-500">
                    No deliverables specified.
                  </p>
                )}
              </div>

              {onOrder && (
                <button type="button"
                  disabled={!ready}
                  onClick={() => onOrder(tier)}
                  className="w-full rounded-xl bg-[#650b83] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#510969] disabled:opacity-50">
                  Request service
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default PricingTable;
