import { useSignupStore } from "../../../../store/useSignupStore";
import {
    clearSignupSession,
    storeSignupSession,
    storeGoogleProfile,
} from "../../../../utils/signupSession";
import GoogleAuthButton from "../../../../components/auth/GoogleAuthButton";
import { useNavigate, useLocation } from "react-router-dom";
import { getCurrentUser, toAuthUser } from "../../../../services/auth.service";
import { useAuthStore } from "../../../../store/useAuthStore";
import { useUIStore } from "../../../../store/useUIStore";
import { communityPostReturnPath } from "../../../community/communityLinks";
import React, { useState } from "react";
import { ArrowLeft, Mail } from "lucide-react";

interface SignInStepOneProps {
  onNext: () => void;
  onBack: () => void;
}

const SignInStepOne: React.FC<SignInStepOneProps> = ({ onNext, onBack }) => {
  const [socialAuthError, setSocialAuthError] = useState("");

  const handleEmailSignIn = () => {
    setSocialAuthError("");
    onNext();
  };

  const navigate = useNavigate();
  const location = useLocation();



  const handleLinkedInSignIn = () => {
    setSocialAuthError("LinkedIn sign-in is not available yet.");
  };

  return (
    <div className="flex flex-col h-full mt-16">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-8 transition-colors w-fit"
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="text-sm font-medium">Back</span>
      </button>

      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome Back
        </h1>
        <p className="text-gray-600 text-base">Please lets sign you in</p>
      </div>
      {socialAuthError && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {socialAuthError}
        </div>
      )}

      {/* Sign-in Options */}
      <div className="flex-1 flex flex-col">
        <div className="space-y-4">
          {/* Continue with Email */}
          <button
            onClick={handleEmailSignIn}
            className="w-full py-4 px-6 rounded-2xl border-2 border-gray-300 hover:border-gray-400 bg-white transition-all flex items-center justify-center gap-3 text-gray-700 font-medium"
          >
            <Mail className="w-5 h-5" />
            <span>Continue with email</span>
          </button>

          {/* OR Divider */}
          <div className="flex items-center gap-4 py-2">
            <div className="flex-1 h-px bg-gray-300"></div>
            <span className="text-gray-500 text-sm font-medium">OR</span>
            <div className="flex-1 h-px bg-gray-300"></div>
          </div>

          {/* Continue with Google */}
          <GoogleAuthButton
            intent="login"
            onSuccess={async (response) => {
              const details = await getCurrentUser(response.token);
              const user = toAuthUser(details);

              const personalInfoComplete = [
                details.first_name,
                details.last_name,
                details.gender,
                details.date_of_birth,
                details.country,
                details.country_code,
                details.phone_number,
              ].every(Boolean);

              if (!personalInfoComplete) {
                clearSignupSession();

                storeSignupSession({
                  token: response.token,
                  expiresAt: response.expires_at,
                });

                storeGoogleProfile({
                  firstName: details.first_name || "",
                  lastName: details.last_name || "",
                });

                const signup = useSignupStore.getState();
                signup.reset();
                signup.setEmail(details.email);
                signup.setUserType(details.user_role);
                signup.setUserName(details.first_name || "");
                signup.setCurrentStep(6);

                useUIStore.getState().closeSigninModal();
                useUIStore.getState().openSignupModal();
                return;
              }
              useAuthStore.getState().setAuth(
                user, response.token, response.expires_at
              );
              useUIStore.getState().closeSigninModal();
              navigate(
                communityPostReturnPath(location.state) ||
                (user.userType === "Freelancer" ? "/applicants" : "/clients")
              );
            }}
          />

          {/* Continue with LinkedIn */}
          <button
            onClick={handleLinkedInSignIn}
            className="w-full py-4 px-6 rounded-2xl border-2 border-gray-300 hover:border-gray-400 bg-white transition-all flex items-center justify-center gap-3 text-gray-700 font-medium"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#0A66C2">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
            </svg>
            <span>Continue with LinkedIn</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignInStepOne;