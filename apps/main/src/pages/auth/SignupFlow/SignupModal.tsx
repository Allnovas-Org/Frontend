import "../auth-modern.css";
import "../auth-glass.css";
import allnovaLogo from "../../../assets/allnova-logo-black.png";
import React, { useState } from "react";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import LeftSide from "./LeftSide";

import SuccessPopup from "./SuccessPopup";
import { useSignupStore } from "../../../store/useSignupStore";
import { clearSignupSession, getGoogleProfile } from "../../../utils/signupSession";

interface SignupModalProps {
	isOpen: boolean;
	onClose: () => void;
}

const SignupModal: React.FC<SignupModalProps> = ({ isOpen, onClose }) => {
	// Use persisted state from store instead of local state
	const currentStep = useSignupStore((s) => s.currentStep);
	const setCurrentStep = useSignupStore((s) => s.setCurrentStep);
	const userType = useSignupStore((s) => s.userType);
	const setUserType = useSignupStore((s) => s.setUserType);
	const userName = useSignupStore((s) => s.userName);
	const resetSignupStore = useSignupStore((s) => s.reset);

	const [showSuccessPopup, setShowSuccessPopup] = useState(false);
	const [resendAfterSeconds, setResendAfterSeconds] = useState(60);
	const navigate = useNavigate();

	if (!isOpen) return null;

	const handleNext = (method?: "email" | "google" | "linkedin") => {
		if (method === "google") {
                        useSignupStore.getState().clearError();
                        setCurrentStep(6);
                        return;
                }

                if (method === "linkedin") {
			useSignupStore
				.getState()
				.setError("LinkedIn sign-up is not available yet.");
			return;
		}
		if (method === "email") useSignupStore.getState().clearError();
		if (currentStep === 6) {
			setShowSuccessPopup(true);
		} else {
			setCurrentStep(currentStep + 1);
		}
	};

	const handleBack = () => {
		// Clear any errors when going back
		useSignupStore.getState().clearError();
		if (currentStep === 6 && getGoogleProfile()) {
                        clearSignupSession();
                        setCurrentStep(2);
                        return;
                }
                setCurrentStep(currentStep - 1);
	};

	const handleClose = () => {
		setShowSuccessPopup(false);
		resetSignupStore();
		clearSignupSession();
		onClose();
	};

	const handleContinueToProfile = () => {
		clearSignupSession();
		navigate("/profile-completion", {
			state: { userType },
		});

		setShowSuccessPopup(false);
		resetSignupStore();
		onClose();
	};

	return (
		<>
			<div className="nova-auth-overlay nova-glass-signin nova-glass-signup">
				<div className="nova-auth-modal" role="dialog" aria-modal="true" aria-label="Create an Allnova account">
					<button
						onClick={handleClose}
						type="button" aria-label="Close authentication" className="nova-auth-close"
					>
						<X className="w-5 h-5" />
					</button>

					<div className="nova-auth-layout">
						<div className="nova-auth-form-panel">
        <div className="nova-glass-brand">
            <img src={allnovaLogo} alt="Allnova" />
            <span>Freelance</span>
        </div>
							<LeftSide
								currentStep={currentStep}
								userType={userType}
								setUserType={setUserType}
								onNext={handleNext}
								onBack={handleBack}
								resendAfterSeconds={resendAfterSeconds}
								onCodeSent={setResendAfterSeconds}
							/>
						</div>

					</div>
				</div>
			</div>

			<SuccessPopup
				isOpen={showSuccessPopup}
				onClose={handleClose}
				onContinue={handleContinueToProfile}
				userName={userName}
			/>
		</>
	);
};

export default SignupModal;
