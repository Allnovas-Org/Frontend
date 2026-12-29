import React from "react";
import type { CatalogueTier } from "../../../services/catalogue.service";

interface PricingTableProps {
  tiers: CatalogueTier[];
  onOrder?: (tier: CatalogueTier) => void;
}

const Check = () => (
  <span className='inline-flex items-center justify-center w-5 h-5 rounded bg-black text-white text-xs'>
    ✓
  </span>
);

const PricingTable = ({ tiers, onOrder }: PricingTableProps) => {
  return (
    <div className='border border-gray-200 rounded-lg overflow-x-auto'>
      <table className='w-full text-sm'>
        <thead className='bg-gray-50'>
          <tr>
            <th className='px-5 py-4 text-left font-medium'>Service Tiers</th>
            {tiers.map((tier) => (
              <th key={tier.tier} className='px-5 py-4 font-medium text-center'>
                {tier.tier}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className='border-t border-gray-200'>
            <td className='px-5 py-4 font-medium'>Delivery Time</td>
            {tiers.map((tier) => (
              <td key={tier.tier} className='text-center'>
                {tier.deliveryTime}
              </td>
            ))}
          </tr>
          <tr className='border-t bg-gray-50 border-gray-200'>
            <td className='px-5 py-4 font-medium'>Plugins Installations</td>
            {tiers.map((tier) => (
              <td key={tier.tier} className='text-center'>
                {tier.features.includes("Plugin Installation") ? <Check /> : "–"}
              </td>
            ))}
          </tr>
          <tr className='border-t border-gray-200'>
            <td className='px-5 py-4 font-medium'>Number Pages</td>
            {tiers.map((tier) => (
              <td key={tier.tier} className='text-center'>
                –
              </td>
            ))}
          </tr>
          <tr className='border-t bg-gray-50 border-gray-200'>
            <td className='px-5 py-4 font-medium'>Responsive Design</td>
            {tiers.map((tier) => (
              <td key={tier.tier} className='text-center'>
                {tier.features.includes("Responsive Design") ? <Check /> : "–"}
              </td>
            ))}
          </tr>
          <tr className='border-t border-gray-200'>
            <td className='px-5 py-4 font-medium'>Revision</td>
            {tiers.map((tier) => (
              <td key={tier.tier} className='text-center'>
                –
              </td>
            ))}
          </tr>
          <tr className='border-t bg-gray-50 border-gray-200'>
            <td className='px-5 py-4 font-medium'>Design System</td>
            {tiers.map((tier) => (
              <td key={tier.tier} className='text-center'>
                {tier.features.includes("Design System") ? <Check /> : "–"}
              </td>
            ))}
          </tr>
          <tr className='border-t border-gray-200'>
            <td className='px-5 py-4 font-medium'>Mockup</td>
            {tiers.map((tier) => (
              <td key={tier.tier} className='text-center'>
                {tier.features.includes("Mockup") ? <Check /> : "–"}
              </td>
            ))}
          </tr>
          <tr className='border-t bg-gray-50 border-gray-200'>
            <td className='px-5 py-4 font-medium'>Price</td>
            {tiers.map((tier) => (
              <td key={tier.tier} className='text-center font-semibold'>
                USD {tier.price}
              </td>
            ))}
          </tr>
          <tr className='border-t border-gray-200'>
            <td />
            {tiers.map((tier) => (
              <td key={tier.tier} className='py-4 text-center'>
                <button type="button" disabled={!onOrder}
                  onClick={() => onOrder?.(tier)}
                  className='px-5 py-2 rounded-md bg-[#650b83] text-white text-xs disabled:opacity-50'>
                  Order Now
                </button>
              </td>
            ))}
          </tr>
        </tbody>
      </table>

    </div>
  );
};

export default PricingTable;
