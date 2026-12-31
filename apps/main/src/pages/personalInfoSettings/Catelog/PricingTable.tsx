import { AllnovaSignatureArrow as ArrowRight } from "../../../../../../shared/ui/AllnovaArrows";
import React, { useState } from "react";
import { Check, Clock, Package } from "lucide-react";
import type { CatalogueTier } from "../../../services/catalogue.service";

interface PricingTableProps {
  tiers: CatalogueTier[];
  onOrder?: (tier: CatalogueTier) => void;
}

export default function PricingTable({ tiers, onOrder }: PricingTableProps) {
  const [active, setActive] = useState(0);
  const tier = tiers[Math.min(active, tiers.length - 1)];

  if (!tier) return <p>No packages configured.</p>;

  const price = Number(tier.price);
  const valid = Number.isFinite(price) && price > 0;

  return <section className="nova-package-selector">
    <div className="nova-package-heading">
      <Package size={19}/>
      <h3>Service packages</h3>
    </div>
    <div className="nova-package-tabs">
      {tiers.map((item, index) => (
        <button type="button" key={item.tier}
          aria-pressed={item === tier}
          onClick={() => setActive(index)}>
          {item.tier}
        </button>
      ))}
    </div>
    <div className="nova-package-price">
      <small>Package price</small>
      <strong>{valid ? new Intl.NumberFormat("en-US", {
        style: "currency", currency: "USD"
      }).format(price) : "Price not set"}</strong>
      <span><Clock size={16}/> {tier.deliveryTime || "Delivery not set"}</span>
    </div>
    <h4>What's included</h4>
    <ul>
      {tier.features.filter(Boolean).map((feature, index) => (
        <li key={index}><Check size={17}/><span>{feature}</span></li>
      ))}
    </ul>
    {onOrder && <button type="button" className="nova-request-primary"
      disabled={!valid || !tier.deliveryTime.trim()}
      onClick={() => onOrder(tier)}>
      Request service <ArrowRight size={17}/>
    </button>}
    {onOrder && <p className="nova-package-note">
      No payment is taken when you send a request.
    </p>}
  </section>;
}
