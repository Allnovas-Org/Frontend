import React, { useState, useId } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";
import { Plus } from "lucide-react";
import { faqs } from "../../innerpages/data/faqs";

const tabs = ["General", "Freelancing", "Account", "Transfer"] as const;
type Tab = typeof tabs[number];

const FAQTabs = () => {
  const [activeTab, setActiveTab] = useState<Tab>("General");
  const [openQuestion, setOpenQuestion] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const uid = useId();

  return (
    <div className="af-faq-content">
      <div className="af-tabs" aria-label="FAQ categories">
        {tabs.map((tab) => (
          <button
            type="button"
            key={tab}
            aria-pressed={activeTab === tab}
            className={`af-tab ${activeTab === tab ? "active" : ""}`}
            onClick={() => {
              setActiveTab(tab);
              setOpenQuestion(null);
            }}
          >
            {activeTab === tab && (
              <motion.span
                layoutId={`${uid}-active-tab`}
                className="af-tab-indicator"
                transition={reduced ? { duration: 0 } : {
                  type: "spring",
                  stiffness: 350,
                  damping: 30,
                }}
              />
            )}
            <span className="af-tab-text">{tab}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.25 }}
          className="af-questions"
        >
          {faqs[activeTab].map((faq, index) => {
            const opened = openQuestion === index;
            const answerId = `${uid}-${activeTab}-${index}`;

            return (
              <div
                key={index}
                className={`af-question ${opened ? "opened" : ""}`}
              >
                <button
                  type="button"
                  className="af-question-button"
                  aria-expanded={opened}
                  aria-controls={opened ? answerId : undefined}
                  onClick={() => setOpenQuestion(opened ? null : index)}
                >
                  <span className="af-question-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="af-question-title">
                    {faq.question}
                  </span>
                  <motion.span
                    className="af-plus"
                    animate={{ rotate: opened ? 45 : 0 }}
                    transition={{ duration: reduced ? 0 : 0.25 }}
                  >
                    <Plus size={21} />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {opened && (
                    <motion.div
                      id={answerId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reduced ? 0 : 0.3 }}
                      style={{ overflow: "hidden" }}
                    >
                      <p className="af-answer">{faq.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default FAQTabs;
