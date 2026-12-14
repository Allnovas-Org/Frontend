import { useAuthStore } from "../../../../store/useAuthStore";
import { useUIStore } from "../../../../store/useUIStore";
import { useNavigate } from "react-router-dom";
import GoogleAuthButton from "../../../../components/auth/GoogleAuthButton";
import { getCurrentUser, toAuthUser } from "../../../../services/auth.service";
import { clearSignupSession, storeSignupSession, storeGoogleProfile } from "../../../../utils/signupSession";
import React from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { useSignupStore } from "../../../../store/useSignupStore";

interface StepTwoProps {
	onNext: (method: "email" | "google" | "linkedin") => void;
	onBack: () => void;
}

const StepTwo: React.FC<StepTwoProps> = ({ onNext, onBack }) => {
        const navigate = useNavigate();
	const error = useSignupStore((state) => state.error);
        const userType = useSignupStore((state) => state.userType);


	return (
		<div className="flex flex-col h-full">
			<button
				onClick={onBack}
				className="flex items-center gap-2 text-gray-700 mb-6 hover:text-gray-900 transition w-fit"
				aria-label="Go back"
			>
				<ArrowLeft size={20} />
				<span>Back</span>
			</button>

			<h1 className="text-3xl font-bold mb-2">
				Welcome! How would you like to join?
			</h1>
			{error && (
				<div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
					{error}
				</div>
			)}

			<div className="space-y-4 mt-8">
				{/* Email Option */}
				<button
					onClick={() => onNext("email")}
					className="w-full py-4 px-6 rounded-xl border-2 border-gray-200 hover:border-gray-300 transition-all flex items-center justify-center gap-3 bg-white"
				>
					<Mail size={20} className="text-gray-600" />
					<span className="font-medium text-gray-700">Continue with email</span>
				</button>

				{/* OR Divider */}
				<div className="flex items-center gap-4 my-6">
					<div className="flex-1 h-px bg-gray-200" />
					<span className="text-sm text-gray-500">OR</span>
					<div className="flex-1 h-px bg-gray-200" />
				</div>

				{/* Google Option */}
                                {userType && (
                                    <GoogleAuthButton
                                        intent="signup"
                                        userType={userType}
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

                                            if (personalInfoComplete) {
                                                clearSignupSession();
                                                useAuthStore.getState().setAuth(
                                                    user,
                                                    response.token,
                                                    response.expires_at
                                                );
                                                useSignupStore.getState().reset();
                                                useUIStore.getState().closeSignupModal();
                                                navigate(user.userType === "Freelancer"
                                                    ? "/applicants"
                                                    : "/clients");
                                                return;
                                            }
                                            clearSignupSession();
                                            storeSignupSession({
                                                token: response.token,
                                                expiresAt: response.expires_at,
                                            });
                                            storeGoogleProfile({
                                                firstName: user.firstName || "",
                                                lastName: user.lastName || "",
                                            });
                                            useSignupStore.getState().setUserName(user.firstName);
                                            onNext("google");
                                        }}
                                    />
                                )}

                                {/* LinkedIn Option */}
				<button
					onClick={() => onNext("linkedin")}
					className="w-full py-4 px-6 rounded-xl border-2 border-gray-200 hover:border-gray-300 transition-all flex items-center justify-center gap-3 bg-white"
				>
					<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
						<path
							d="M18.5236 0H1.47639C0.660764 0 0 0.647222 0 1.44653V18.5535C0 19.3528 0.660764 20 1.47639 20H18.5236C19.3392 20 20 19.3528 20 18.5535V1.44653C20 0.647222 19.3392 0 18.5236 0ZM5.93056 17.0431H2.96528V7.49653H5.93056V17.0431ZM4.44792 6.19514C3.49653 6.19514 2.72569 5.42431 2.72569 4.47292C2.72569 3.52153 3.49653 2.75069 4.44792 2.75069C5.39931 2.75069 6.17014 3.52153 6.17014 4.47292C6.17014 5.42431 5.39931 6.19514 4.44792 6.19514ZM17.0431 17.0431H14.0785V12.4014C14.0785 11.2951 14.0576 9.87153 12.5347 9.87153C10.9903 9.87153 10.7514 11.0757 10.7514 12.3194V17.0431H7.78681V7.49653H10.6319V8.80139H10.6736C11.0729 8.05069 12.0451 7.25764 13.4844 7.25764C16.4896 7.25764 17.0431 9.23542 17.0431 11.8049V17.0431Z"
							fill="#0A66C2"
						/>
					</svg>
					<span className="font-medium text-gray-700">Continue with LinkedIn</span>
				</button>
			</div>
		</div>
	);
};

export default StepTwo;