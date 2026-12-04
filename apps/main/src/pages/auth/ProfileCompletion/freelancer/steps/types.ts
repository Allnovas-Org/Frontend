export interface FreelancerOnboardingStepProps {
	registerSave: (step: number, save: () => Promise<void>) => void;
	onError: (message: string) => void;
}
