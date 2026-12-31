import { AllnovaSignatureArrow as ArrowRight } from "../../../../../../../shared/ui/AllnovaArrows";
import React from "react";
import logo from "../../../../assets/allnova-logo-black.png";
import { Laptop, BriefcaseBusiness, Check } from "lucide-react";

interface StepOneProps {
  userType: "Freelancer" | "Client" | null;
  setUserType: (type: "Freelancer" | "Client" | null) => void;
  onNext: () => void;
}

const StepOne: React.FC<StepOneProps> = ({
  userType,
  setUserType,
  onNext,
}) => {
  const options = [
    {
      type: "Freelancer" as const,
      title: "Freelancer",
      description:
        "Find work",
      icon: Laptop,
    },
    {
      type: "Client" as const,
      title: "Client",
      description:
        "Hire talent",
      icon: BriefcaseBusiness,
    },
  ];

  return (
    <div className="nova-account-selection">
      <img
        src={logo}
        alt="Allnova"
        className="nova-account-logo"
      />
      <div className="nova-account-eyebrow">
        <span />
        LET'S GET STARTED
      </div>

      <h1>Welcome to Allnova</h1>

      <p className="nova-account-description">
        Choose how you'd like to get started.
      </p>

      <div className="nova-account-options">
        {options.map((option) => {
          const Icon = option.icon;
          const selected = userType === option.type;

          return (
            <button
              key={option.type}
              type="button"
              aria-pressed={selected}
              onClick={() => setUserType(option.type)}
              className={`nova-account-option ${
                selected ? "is-selected" : ""
              }`}
            >
              <div className="nova-account-icon">
                <Icon size={25} strokeWidth={1.7} />
              </div>

              <div className="nova-account-option-text">
                <h3>{option.title}</h3>
                <p>{option.description}</p>
              </div>

              <div className="nova-account-check">
                {selected && <Check size={13} />}
              </div>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={!userType}
        onClick={() => userType && onNext()}
        className="nova-account-continue"
      >
        Continue
        <ArrowRight size={19} />
      </button>

      <div className="nova-account-bottom">
        Your skills. Your ambitions. Your future.
      </div>
    </div>
  );
};

export default StepOne;
