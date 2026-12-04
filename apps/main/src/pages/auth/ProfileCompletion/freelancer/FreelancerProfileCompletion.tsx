import React, { useCallback, useEffect, useRef, useState } from "react";
import {
	CreditCard,
	GraduationCap,
	Globe,
	ShieldCheck,
	User,
	Wrench,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../../../store/useAuthStore";
import { getApiErrorMessage } from "../../../../utils/apiError";
import {
	completeFreelancerProfile,
	getOnboardingProgress,
	saveOnboardingProgress,
} from "../../../../services/freelancer-onboarding.service";
import SkillsStep from "./steps/SkillsStep";
import ToolsStep from "./steps/ToolsStep";
import EducationStep from "./steps/EducationStep";
import LanguageStep from "./steps/LanguageStep";
import PaymentStep from "./steps/PaymentStep";
import VerificationStep from "./steps/VerificationStep";
import AboutMeStep from "./steps/AboutMeStep";
import type { FreelancerOnboardingStepProps } from "./steps/types";

const FreelancerProfileCompletion = () => {
	const [currentStep, setCurrentStep] = useState(1);
	const [error, setError] = useState("");
	const [isReady, setIsReady] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const saveFunctions = useRef<Record<number, () => Promise<void>>>({});
	const navigate = useNavigate();
	const updateUser = useAuthStore((state) => state.updateUser);

	useEffect(() => {
		let active = true;
		getOnboardingProgress()
			.then((progress) => {
				if (!active) return;
				if (progress.profile_completed) {
					navigate("/applicants", { replace: true });
					return;
				}
				setCurrentStep(Math.min(7, Math.max(1, progress.step)));
			})
			.catch((requestError) => {
				if (active) {
					setError(getApiErrorMessage(
						requestError,
						"Could not load your saved onboarding progress.",
					));
				}
			})
			.finally(() => {
				if (active) setIsReady(true);
			});
		return () => {
			active = false;
		};
	}, [navigate]);

	const registerSave = useCallback<FreelancerOnboardingStepProps["registerSave"]>(
		(step, save) => {
			saveFunctions.current[step] = save;
		},
		[],
	);

	const saveCurrentStep = useCallback(async () => {
		const save = saveFunctions.current[currentStep];
		if (!save) {
			throw new Error("This onboarding stage is still loading.");
		}
		await save();
	}, [currentStep]);

	const handleNext = async () => {
		if (isSaving || currentStep >= 7) return;
		setError("");
		setIsSaving(true);
		try {
			await saveCurrentStep();
			await saveOnboardingProgress(currentStep + 1);
			setCurrentStep((step) => step + 1);
		} catch (requestError) {
			setError(getApiErrorMessage(requestError, "Could not save this stage."));
		} finally {
			setIsSaving(false);
		}
	};

	const handleBack = async () => {
		if (isSaving || currentStep <= 1) return;
		setError("");
		setIsSaving(true);
		try {
			await saveOnboardingProgress(currentStep - 1);
			setCurrentStep((step) => step - 1);
		} catch (requestError) {
			setError(getApiErrorMessage(requestError, "Could not save your progress."));
		} finally {
			setIsSaving(false);
		}
	};

	const handleSaveAndContinueLater = async () => {
		if (isSaving) return;
		setError("");
		setIsSaving(true);
		try {
			for (let step = 1; step <= currentStep; step += 1) {
				const save = saveFunctions.current[step];
				if (save) await save();
			}
			await saveOnboardingProgress(currentStep);
			navigate("/", { replace: true });
		} catch (requestError) {
			setError(getApiErrorMessage(requestError, "Could not save this stage."));
		} finally {
			setIsSaving(false);
		}
	};

	const handleComplete = async () => {
		if (isSaving) return;
		setError("");
		setIsSaving(true);
		try {
			await saveCurrentStep();
			const result = await completeFreelancerProfile();
			if (!result.profile_completed) {
				throw new Error("The server has not marked your profile complete.");
			}
			updateUser({ profileCompleted: true });
			navigate("/applicants", { replace: true });
		} catch (requestError) {
			setError(getApiErrorMessage(requestError, "Could not complete your profile."));
		} finally {
			setIsSaving(false);
		}
	};

	const steps = [
		{ id: 1, icon: User, label: "Skills" },
		{ id: 2, icon: Wrench, label: "Tools" },
		{ id: 3, icon: GraduationCap, label: "Education" },
		{ id: 4, icon: Globe, label: "Language" },
		{ id: 5, icon: CreditCard, label: "Payment" },
		{ id: 6, icon: ShieldCheck, label: "Verification" },
		{ id: 7, icon: User, label: "About Me" },
	];
	const progressPercentage = (currentStep / steps.length) * 100;
	const stepProps: FreelancerOnboardingStepProps = {
		registerSave,
		onError: setError,
	};

	return (
		<div className="min-h-screen bg-white">
			<div className="max-w-4xl mx-auto px-4 md:px-8 py-8 md:py-12">
				<div className="mb-8 md:mb-12">
					<div className="flex justify-between items-center mb-4">
						<h1 className="text-lg md:text-xl font-semibold">
							Complete Your Profile
						</h1>
						<span className="text-xs text-gray-600">
							{currentStep} of {steps.length}
						</span>
					</div>

					<div className="w-full h-1.5 bg-gray-200 rounded-full mb-8">
						<div
							className="h-full bg-gray-800 rounded-full transition-all duration-500"
							style={{ width: `${progressPercentage}%` }}
						/>
					</div>

					<div className="flex justify-between items-center">
						{steps.map((step) => {
							const Icon = step.icon;
							const isCompleted = step.id < currentStep;
							const isActive = step.id === currentStep;
							return (
								<div key={step.id} className="flex flex-col items-center">
									<div
										className={`w-8 h-8 md:w-12 md:h-12 rounded-full flex items-center justify-center mb-2 transition-colors ${
											isCompleted || isActive ? "bg-gray-700" : "bg-gray-300"
										}`}
									>
										<Icon className="w-4 h-4 md:w-6 md:h-6 text-white" />
									</div>
									<span
										className={`text-[10px] md:text-sm text-center ${
											isActive ? "font-semibold text-gray-900" : "text-gray-500"
										}`}
									>
										{step.label}
									</span>
								</div>
							);
						})}
					</div>
				</div>

				{error && (
					<div
						role="alert"
						className="mb-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
					>
						{error}
					</div>
				)}

				{!isReady ? (
					<div role="status" className="py-12 text-center text-sm text-gray-600">
						Loading your saved onboarding progress...
					</div>
				) : (
					<>
						<div className="mb-8">
							<div hidden={currentStep !== 1}>
								<SkillsStep {...stepProps} />
							</div>
							<div hidden={currentStep !== 2}>
								<ToolsStep {...stepProps} />
							</div>
							<div hidden={currentStep !== 3}>
								<EducationStep {...stepProps} />
							</div>
							<div hidden={currentStep !== 4}>
								<LanguageStep {...stepProps} />
							</div>
							<div hidden={currentStep !== 5}>
								<PaymentStep {...stepProps} />
							</div>
							<div hidden={currentStep !== 6}>
								<VerificationStep {...stepProps} />
							</div>
							<div hidden={currentStep !== 7}>
								<AboutMeStep {...stepProps} />
							</div>
						</div>

						<div className="w-full flex justify-between items-center pt-6 md:pt-8">
							<button
								onClick={handleBack}
								disabled={currentStep === 1 || isSaving}
								className={`flex items-center gap-2 px-3 py-2 rounded-lg transition text-xs md:text-sm ${
									currentStep === 1 || isSaving
										? "text-gray-400 cursor-not-allowed"
										: "text-gray-700 hover:bg-gray-100"
								}`}
							>
								<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
								</svg>
								Previous
							</button>

							<div className="flex gap-3">
								<button
									onClick={handleSaveAndContinueLater}
									disabled={isSaving}
									className="px-3 md:px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition text-xs md:text-sm disabled:opacity-60"
								>
									Save & Continue Later
								</button>
								{currentStep === 7 ? (
									<button
										onClick={handleComplete}
										disabled={isSaving}
										className="px-4 md:px-5 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition flex items-center gap-2 text-xs md:text-sm disabled:opacity-60"
									>
										{isSaving ? "Saving..." : "Complete Profile"}
									</button>
								) : (
									<button
										onClick={handleNext}
										disabled={isSaving}
										className="px-4 md:px-5 py-2 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 transition flex items-center gap-2 text-xs md:text-sm disabled:opacity-60"
									>
										{isSaving ? "Saving..." : "Next"}
										<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
										</svg>
									</button>
								)}
							</div>
						</div>
					</>
				)}
			</div>
		</div>
	);
};

export default FreelancerProfileCompletion;
