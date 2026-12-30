import AllnovaPremiumSelect from "../../../../../../../../shared/ui/PremiumSelect";
import { ContentSkeleton } from "../../../../../components/loading/Loading";
import React, { useCallback, useEffect, useState } from "react";
import { X } from "lucide-react";
import {
	getFreelancerSkills,
	saveFreelancerSkills,
} from "../../../../../services/freelancer-onboarding.service";
import { ClassificationFields } from "../../../../personalInfoSettings/Skills/ProfessionalClassifications";
import { useProfessionalClassifications } from "../../../../../hooks/useProfessionalClassifications";
import { getApiErrorMessage } from "../../../../../utils/apiError";
import type { FreelancerOnboardingStepProps } from "./types";

const SkillsStep = ({ registerSave, onError }: FreelancerOnboardingStepProps) => {
	const [selectedSkill, setSelectedSkill] = useState("");
	const [skills, setSkills] = useState<string[]>([]);
	const [experience, setExperience] = useState("Entry Level (0-2 years)");
	const [savedYears, setSavedYears] = useState<number | null>(null);
	const [experienceChanged, setExperienceChanged] = useState(false);
	const [isLoaded, setIsLoaded] = useState(false);

	const { query: classificationQuery, value: classifications, setValue: setClassifications, save: saveClassifications } = useProfessionalClassifications();

	const [selectedSpecializations, setSelectedSpecializations] = useState<
		string[]
	>([]);

	useEffect(() => {
		let active = true;
		getFreelancerSkills()
			.then((saved) => {
				if (!active) return;
				setSkills(saved.skills);
				setSelectedSpecializations(saved.specialization);
				setSavedYears(saved.years_of_experience);
				setExperienceChanged(false);
				setExperience(
					saved.years_of_experience < 2
						? "Entry Level (0-2 years)"
						: saved.years_of_experience < 5
							? "Intermediate (2-5 years)"
							: "Expert (5+ years)",
				);
				setIsLoaded(true);
			})
			.catch((error) => {
				if (active) onError(getApiErrorMessage(error, "Could not load your saved skills."));
			});
		return () => {
			active = false;
		};
	}, [onError]);

	const save = useCallback(async () => {
		if (!isLoaded) throw new Error("Your saved skills are still loading.");
                if (!skills.some(skill => skill.trim())) {
                    throw new Error("Add at least one professional skill.");
                }
		if (!classificationQuery.isSuccess) throw new Error("Could not load your saved professional categories.");
		const yearsOfExperience = !experienceChanged && savedYears !== null
			? savedYears
			: experience.startsWith("Entry")
				? 0
				: experience.startsWith("Intermediate")
					? 3
					: 5;
		await saveFreelancerSkills({
			skills,
			years_of_experience: yearsOfExperience,
			specialization: selectedSpecializations,
		});
		await saveClassifications(classifications);
	}, [experience, experienceChanged, isLoaded, savedYears, selectedSpecializations, skills, classificationQuery.isSuccess, classifications, saveClassifications]);

	useEffect(() => {
		registerSave(1, save);
	}, [registerSave, save]);

	return (
		<div>
			<h2 data-onboarding-intro="true" className="text-2xl font-bold mb-2">Skills and expertise</h2>
			<p data-onboarding-intro="true" className="text-gray-600 mb-8">
				Add the skills that best describe your professional capabilities.
			</p>

			{/* Your Skills */}
			<div className="mb-6 max-lg:text-sm">
				<label htmlFor="nova-professional-skill" className="block font-medium mb-3">Professional skills</label>
				<div className="flex gap-3">
					<input
						id="nova-professional-skill"
                                                value={selectedSkill}
						onChange={(e) => setSelectedSkill(e.target.value)}
        onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                e.preventDefault();
                const skill = selectedSkill.trim();
                if (skill && !skills.some(item => item.toLowerCase() === skill.toLowerCase())) {
                    setSkills(previous => [...previous, skill]);
                }
                setSelectedSkill("");
            }
        }}
						placeholder="Enter a skill, e.g. Web development"
						maxLength={100}
						className="flex-1 min-w-0 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A0DAD]"
					/>
					<button
						type="button"
						onClick={() => {
							const skill = selectedSkill.trim();
							if (skill && !skills.some(item => item.toLowerCase() === skill.toLowerCase())) {
								setSkills([...skills, skill]);
								setSelectedSkill("");
							}
						}}
						aria-label="Add professional skill"
                                                className="nova-skill-add px-6 py-3 bg-[#6A0DAD] text-white rounded-lg font-semibold hover:bg-[#5a0b92]"
					>
						+
					</button>
				</div>

				{/* Selected Skills */}
				<div className="flex flex-wrap gap-2 mt-3">
					{skills.map((skill, index) => (
						<span
							key={index}
							className="px-4 py-2 bg-purple-100 text-[#6A0DAD] rounded-full flex items-center gap-2"
						>
							{skill}
							<X
								className="w-4 h-4 cursor-pointer"
								onClick={() => setSkills(skills.filter((_, i) => i !== index))}
							/>
						</span>
					))}
				</div>
			</div>

			{/* Years of Experience */}
			<div className="mb-8 max-lg:text-sm">
				<label htmlFor="nova-years-experience" className="block font-medium mb-3">Years of experience</label>
				<AllnovaPremiumSelect
					id="nova-years-experience"
                                        value={experience}
					onChange={(e) => {
						setExperience(e.target.value);
						setExperienceChanged(true);
					}}
					className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A0DAD]"
				>
					<option>Entry Level (0-2 years)</option>
					<option>Intermediate (2-5 years)</option>
					<option>Expert (5+ years)</option>
				</AllnovaPremiumSelect>
			</div>

			<div className="mt-8">
				{classificationQuery.isPending && <ContentSkeleton variant="profile" label="Loading professional categories..."/>}
				{classificationQuery.isError && <p role="alert" className="text-red-600">Could not load your saved categories. <button type="button" className="underline" onClick={() => void classificationQuery.refetch()}>Retry</button></p>}
				{classificationQuery.isSuccess && <ClassificationFields dropdown value={classifications} onChange={setClassifications} />}
			</div>
		</div>
	);
};

export default SkillsStep;
