import AllnovaPremiumSelect from "../../../../../../../shared/ui/PremiumSelect";
import React from "react";
import { Field, ErrorMessage, useFormikContext } from "formik";
import { Plus, Trash2, Package } from "lucide-react";
import type { CatalogueFormValues } from "../CreateCatalogue";

const PricingTable = () => {
  const { values, setFieldValue } =
    useFormikContext<CatalogueFormValues>();

  const resizePackages = (count: number) => {
    const names = ["Basic", "Standard", "Premium"];

    if (
      count < values.pricing.length &&
      values.pricing.slice(count).some(
        tier => tier.price || tier.deliveryTime || tier.features.length
      ) &&
      !window.confirm("Remove the extra packages and their details?")
    ) return;

    void setFieldValue("pricing",
      names.slice(0, count).map((name, index) =>
        values.pricing[index] || {
          tier: name,
          price: "",
          deliveryTime: "",
          features: [],
        }
      )
    );
  };

  return (
    <section className="nova-editor-stage nova-stage-pricing space-y-6">
      <header>
        <h3 className="text-xl font-semibold">Pricing and packages</h3>
        <p className="mt-2 text-sm text-gray-500">
          Define what clients receive, how much it costs and when
          you will deliver it.
        </p>
      </header>

      <div className="rounded-2xl border border-purple-100 p-5">
        <p className="mb-3 text-sm font-medium">
          How many packages would you like to offer?
        </p>

        <div className="grid gap-3 sm:grid-cols-3">
          {[1, 2, 3].map(count => (
            <button
              key={count}
              type="button"
              aria-pressed={values.pricing.length === count}
              onClick={() => resizePackages(count)}
              className={`rounded-xl border p-4 text-left ${
                values.pricing.length === count
                  ? "border-[#650b83] bg-purple-50 text-[#650b83]"
                  : "border-gray-200"
              }`}
            >
              <span className="block text-sm font-semibold">
                {count === 1 ? "Single package" : `${count} packages`}
              </span>
              <span className="mt-1 block text-xs opacity-70">
                {count === 1
                  ? "One clear offering"
                  : count === 2
                  ? "Give clients more choice"
                  : "Offer three service levels"}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className={`nova-package-grid packages-${values.pricing.length}`}>
        {values.pricing.map((tier, index) => (
          <article key={tier.tier}
            className="nova-package-card min-w-0 space-y-5">

            <div className="flex items-center gap-2 text-[#650b83]">
              <Package size={20}/>
              <h4 className="font-semibold">
                {values.pricing.length === 1
                  ? "Service package"
                  : tier.tier}
              </h4>
            </div>

            <label className="block text-sm font-medium">
              Package price (USD)
              <div className="mt-2 flex items-center rounded-xl border border-gray-200">
                <span className="px-3 text-gray-500">USD</span>
                <Field
                  name={`pricing[${index}].price`}
                  type="text"
                  inputMode="decimal"
                  placeholder="100.00"
                  className="min-w-0 flex-1 bg-transparent p-3 outline-none"
                />
              </div>
              <ErrorMessage
                name={`pricing[${index}].price`}
                component="div"
                className="mt-1 text-xs text-red-600"
              />
            </label>

            <label className="block text-sm font-medium">
              Delivery timeline
              <Field as={AllnovaPremiumSelect}
                name={`pricing[${index}].deliveryTime`}
                className="mt-2 w-full rounded-xl border border-gray-200 bg-transparent p-3">
                <option value="">Select delivery time</option>
                {Array.from({ length: 365 }, (_, i) => i + 1)
                  .map(days => {
                    const label = `${days} ${days === 1 ? "day" : "days"}`;
                    return <option key={days} value={label}>{label}</option>;
                  })}
              </Field>
              <ErrorMessage
                name={`pricing[${index}].deliveryTime`}
                component="div"
                className="mt-1 text-xs text-red-600"
              />
            </label>

            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium">Included deliverables</p>
                <p className="mt-1 text-xs text-gray-500">
                  Describe exactly what the client will receive,
                  including any revision allowance.
                </p>
              </div>

              {tier.features.map((feature, featureIndex) => (
                <div key={featureIndex} className="flex gap-2">
                  <input
                    aria-label={`Deliverable ${featureIndex + 1}`}
                    value={feature}
                    maxLength={150}
                    placeholder="Describe a deliverable"
                    onChange={event => void setFieldValue(
                      `pricing[${index}].features[${featureIndex}]`,
                      event.target.value
                    )}
                    className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-transparent p-3 text-sm"
                  />

                  <button type="button"
                    aria-label="Remove deliverable"
                    onClick={() => void setFieldValue(
                      `pricing[${index}].features`,
                      tier.features.filter((_, i) => i !== featureIndex)
                    )}
                    className="rounded-lg border px-3 text-gray-500 hover:text-red-600">
                    <Trash2 size={16}/>
                  </button>
                </div>
              ))}

              <button type="button"
                disabled={tier.features.length >= 10}
                onClick={() => void setFieldValue(
                  `pricing[${index}].features`,
                  [...tier.features, ""]
                )}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#650b83] disabled:opacity-40">
                <Plus size={16}/> Add deliverable
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="rounded-xl bg-purple-50 p-4 text-sm text-[#650b83]">
        Set prices that reflect the actual scope of your work.
        Avoid promising unlimited work or revisions.
      </div>
    </section>
  );
};

export default PricingTable;
