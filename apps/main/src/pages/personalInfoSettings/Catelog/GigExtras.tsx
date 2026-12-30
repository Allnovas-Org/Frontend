import React from "react";
import FAQItem from "./FAQItem";
import { FAQ } from "../../../types";

interface GigExtrasProps {
  data: {
    requirements: string[];
    specificRequirements: string[];
    workflow: string[];
    faqs: FAQ[];
  };
}

const GigExtras = ({ data }: GigExtrasProps) => {
  const sections = [
    {
      title: "Before we get started",
      items: data.requirements,
    },
    {
      title: "Information you should provide",
      items: data.specificRequirements,
    },
    {
      title: "How the service works",
      items: data.workflow,
    },
  ];

  return (
    <section className="mt-8 space-y-6">
      {sections.map(({ title, items }) => {
        const content = items.filter(item => item.trim());

        if (!content.length) return null;

        return (
          <div key={title}
            className="rounded-2xl border border-gray-200 p-5">
            <h3 className="mb-4 text-base font-semibold">
              {title}
            </h3>

            <div className="space-y-3">
              {content.map((item, index) => (
                <p key={index}
                  className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                  {item}
                </p>
              ))}
            </div>
          </div>
        );
      })}

      {data.faqs.length > 0 && (
        <div className="rounded-2xl border border-gray-200 p-5">
          <h3 className="mb-4 text-base font-semibold">
            Frequently asked questions
          </h3>
          <div className="space-y-3">
            {data.faqs.map((faq, index) => (
              <FAQItem key={index} faq={faq}/>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default GigExtras;
