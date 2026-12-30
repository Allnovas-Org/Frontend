import React, { useState } from "react";
import { CheckCircle2, Circle, Eye, ArrowLeft } from "lucide-react";
import { useFormikContext } from "formik";
import type { CatalogueFormValues } from "../CreateCatalogue";
import PricingTable from "../PricingTable";
import GigExtras from "../GigExtras";

interface PublishStatusProps {
  percent: number;
  completion: Record<string, boolean>;
  onSaveDraft?: () => void;
  onEditSection?: (index: number) => void;
}

const sections = [
  ["basic", "Service overview", "Title, category and summary"],
  ["pricing", "Pricing and packages", "Pricing, timelines and deliverables"],
  ["description", "Service description", "Description and FAQs"],
  ["requirements", "Client requirements", "Instructions and questions"],
  ["gallery", "Service gallery", "Relevant service images"],
];

const PublishStatus = ({
  percent,
  completion,
  onSaveDraft,
  onEditSection,
}: PublishStatusProps) => {
  const { values, isSubmitting } =
    useFormikContext<CatalogueFormValues>();
  const [preview, setPreview] = useState(false);

  if (preview) {
    return (
      <section className="nova-editor-stage nova-stage-review space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button"
            onClick={() => setPreview(false)}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#650b83]">
            <ArrowLeft size={16}/> Back to review
          </button>
          <span className="rounded-full bg-purple-50 px-3 py-2 text-xs text-[#650b83]">
            Client preview
          </span>
        </div>

        <div className="rounded-2xl border p-5 sm:p-7">
          <p className="text-xs text-gray-500">{values.category}</p>
          <h2 className="my-3 text-2xl font-semibold">
            {values.title || "Untitled service"}
          </h2>
          <p className="mb-5 whitespace-pre-wrap text-sm leading-relaxed">
            {values.summary}
          </p>

          {values.gallery.length > 0 && (
            <div className="mb-6 space-y-3">
              <img src={values.gallery[0].preview}
                alt="Service preview"
                className="aspect-video w-full rounded-xl object-contain bg-gray-50"/>
              <div className="grid grid-cols-4 gap-2">
                {values.gallery.slice(1).map(image => (
                  <img key={image.id} src={image.preview}
                    alt="Additional service image"
                    className="aspect-video w-full rounded-lg object-cover"/>
                ))}
              </div>
            </div>
          )}

          <h3 className="mb-3 font-semibold">About this service</h3>
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
            {values.description}
          </p>

          <PricingTable tiers={values.pricing}/>

          <GigExtras data={{
            requirements: [
              values.requirements.general,
              values.requirements.additional,
            ].filter(Boolean),
            specificRequirements:
              values.requirements.specific.map(item =>
                item.label + (item.required ? " (Required)" : "")
              ),
            workflow: values.process ? [values.process] : [],
            faqs: values.faqs.map(item => ({
              question: item.q,
              answer: item.a,
            })),
          }}/>
        </div>
      </section>
    );
  }

  return (
    <section className="nova-editor-stage nova-stage-review space-y-6">
      <header>
        <h3 className="text-xl font-semibold">Review your service</h3>
        <p className="mt-2 text-sm text-gray-500">
          Check your information before making your service available.
        </p>
      </header>

      <div className="rounded-2xl border p-5">
        <div className="mb-3 flex justify-between text-sm font-medium">
          <span>Service readiness</span>
          <span>{percent}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-gray-100">
          <div className="h-full rounded-full bg-[#650b83]"
            style={{ width: `${percent}%` }}/>
        </div>
      </div>

      <div className="space-y-3">
        {sections.map(([id, name, description], index) => (
          <button key={id} type="button"
            disabled={isSubmitting}
            onClick={() => onEditSection?.(index)}
            className="nova-review-row">
            {completion[id]
              ? <CheckCircle2 size={21} className="shrink-0 text-green-600"/>
              : <Circle size={21} className="shrink-0 text-gray-300"/>}
            <div className="flex-1">
              <p className="text-sm font-medium">{name}</p>
              <p className="mt-1 text-xs text-gray-500">{description}</p>
            </div>
            <span className="text-xs font-medium text-[#650b83]">Edit</span>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-purple-100 p-5">
        <h4 className="text-sm font-semibold">Before publishing</h4>
        <p className="mt-2 text-sm leading-relaxed text-gray-500">
          Make sure your service information is accurate, your pricing
          reflects the agreed scope and you have permission to use
          all uploaded images. Only identity-verified Freelancers
          can publish services.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button"
          disabled={isSubmitting}
          onClick={() => setPreview(true)}
          className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-medium">
          <Eye size={17}/> Preview service
        </button>
        <button type="button"
          disabled={isSubmitting}
          onClick={onSaveDraft}
          className="rounded-xl border px-5 py-3 text-sm font-medium">
          Save and exit
        </button>
      </div>
    </section>
  );
};

export default PublishStatus;
