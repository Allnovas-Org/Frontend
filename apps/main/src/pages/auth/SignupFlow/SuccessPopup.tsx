import { AllnovaSignatureArrow as ArrowRight } from "../../../../../../shared/ui/AllnovaArrows";
import React, { useId } from "react";
import { X } from "lucide-react";
import "./welcome-premium.css";

interface SuccessPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: () => void;
  userName?: string;
}

const SuccessPopup: React.FC<SuccessPopupProps> = ({
  isOpen,
  onClose,
  onContinue,
  userName,
}) => {
  const id = useId();
  const name = userName?.trim();

  if (!isOpen) return null;

  return (
    <div className="nova-welcome-backdrop">
      <section
        className="nova-welcome-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close welcome message"
          className="nova-welcome-close"
        >
          <X size={19} />
        </button>

        <div className="nova-welcome-art" aria-hidden="true">
          <div className="nova-welcome-orbit orbit-one" />
          <div className="nova-welcome-orbit orbit-two" />
          <div className="nova-welcome-orbit orbit-three" />
          <div className="nova-welcome-glow" />

          <svg viewBox="0 0 340 235" fill="none">
            <defs>
              <linearGradient id={`${id}-purple`}
                x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#A36BCE"/>
                <stop offset="1" stopColor="#4C106D"/>
              </linearGradient>
              <linearGradient id={`${id}-glass`}
                x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#FFFFFF"/>
                <stop offset="1" stopColor="#EEE0F8"/>
              </linearGradient>
            </defs>

            <ellipse cx="170" cy="207" rx="84" ry="9"
              fill="#D8C2E7" opacity=".45"/>

            <g className="nova-welcome-rear">
              <rect x="98" y="39" width="146" height="158"
                rx="18" fill={`url(#${id}-purple)`}
                transform="rotate(-12 171 118)"/>
            </g>

            <g className="nova-welcome-profile">
              <g transform="rotate(7 176 118)">
                <rect x="103" y="39" width="146" height="158"
                  rx="18" fill={`url(#${id}-glass)`}
                  stroke="white"/>
                <circle cx="176" cy="86" r="26"
                  fill="#DFC6EF"/>
                <circle cx="176" cy="78" r="10"
                  fill="#8247AD"/>
                <path d="M157 103 Q157 87 176 87 Q195 87 195 103"
                  fill="#8247AD"/>
                <rect x="140" y="124" width="72" height="7"
                  rx="3.5" fill="#63417D"/>
                <rect x="152" y="138" width="48" height="4"
                  rx="2" fill="#B9A3C8"/>
                <rect x="123" y="155" width="106" height="5"
                  rx="2.5" fill="#DFD2E9"/>
                <rect x="123" y="169" width="78" height="5"
                  rx="2.5" fill="#DFD2E9"/>
              </g>
            </g>

            <g className="nova-welcome-check">
              <rect x="223" y="142" width="48" height="48"
                rx="15" fill={`url(#${id}-purple)`}/>
              <path d="m236 166 8 8 14 -17"
                stroke="white" strokeWidth="3"
                strokeLinecap="round" strokeLinejoin="round"/>
            </g>

            <g className="nova-welcome-chart">
              <rect x="64" y="83" width="45" height="40"
                rx="12" fill="white"/>
              <path d="M75 111 V102 M85 111 V96 M95 111 V91"
                stroke="#9556BF" strokeWidth="4"
                strokeLinecap="round"/>
            </g>

            <circle cx="278" cy="65" r="5" fill="#C39ADD"/>
            <circle cx="59" cy="160" r="4" fill="#B88BD5"/>
          </svg>
        </div>

        <div className="nova-welcome-content">
          <div className="nova-welcome-greeting">
            {name ? `Welcome, ${name}!` : "Welcome!"}
          </div>

          <h1 id={id}>Let's Complete Your Profile</h1>

          <p>
            You're just a few steps away from getting
            matched with top design jobs.
          </p>

          <button
            type="button"
            onClick={onContinue}
            className="nova-welcome-continue"
          >
            Continue Setup
            <ArrowRight size={19}/>
          </button>
        </div>
      </section>
    </div>
  );
};

export default SuccessPopup;
