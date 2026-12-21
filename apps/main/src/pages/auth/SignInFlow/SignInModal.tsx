import "../auth-modern.css";
import "../auth-glass.css";
import allnovaLogo from "../../../assets/allnova-logo-black.png";
import React, { useState } from "react";
import { X } from "lucide-react";
import LeftSide from "./LeftSide";


interface SignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToSignUp?: () => void;
}

const SignInModal: React.FC<SignInModalProps> = ({
  isOpen,
  onClose,
  onSwitchToSignUp,
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  if (!isOpen) return null;

  const handleNext = () => {
    setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    if (currentStep === 1) {
      handleClose();
    } else {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleClose = () => {
    setCurrentStep(1);
    setShowForgotPassword(false);
    onClose();
  };

  const handleJoin = () => {
    handleClose();
    if (onSwitchToSignUp) {
      onSwitchToSignUp();
    }
  };

  const handleForgotPassword = () => {
    setShowForgotPassword(true);
  };

  const handleForgotPasswordBack = () => {
    setShowForgotPassword(false);
  };

  const handleForgotPasswordComplete = () => {
    // Password reset complete - go back to sign in
    setShowForgotPassword(false);
    setCurrentStep(2);
    // Optionally show a success message
  };

  return (
    <div className="nova-auth-overlay nova-glass-signin">
      <div className="nova-auth-modal" role="dialog" aria-modal="true" aria-label="Allnova sign in">
        {/* Close Button */}
        <button
          onClick={handleClose}
          type="button" aria-label="Close authentication" className="nova-auth-close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="nova-auth-layout">
          {/* Left Side - Steps */}
          <div className="nova-auth-form-panel">
            <div className="nova-glass-brand">
              <img src={allnovaLogo} alt="Allnova" />
              <span>Freelance</span>
            </div>
            <LeftSide
              currentStep={currentStep}
              showForgotPassword={showForgotPassword}
              onNext={handleNext}
              onBack={handleBack}
              onJoin={handleJoin}
              onForgotPassword={handleForgotPassword}
              onForgotPasswordBack={handleForgotPasswordBack}
              onForgotPasswordComplete={handleForgotPasswordComplete}
            />
          </div>



        </div>
      </div>
    </div>
  );
};

export default SignInModal;
