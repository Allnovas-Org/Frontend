import React, { useCallback, useEffect, useState } from "react";
import { Globe2, Plus, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { Autocomplete, TextField } from "@mui/material";
import {
	getFreelancerLanguages,
	saveFreelancerLanguages,
} from "../../../../../services/freelancer-onboarding.service";
import { getApiErrorMessage } from "../../../../../utils/apiError";
import type { FreelancerOnboardingStepProps } from "./types";

interface Language {
	language: string;
	proficiency: string;
}

const LanguageStep = ({ registerSave, onError }: FreelancerOnboardingStepProps) => {
	const [languages, setLanguages] = useState<Language[]>([]);
	const [isLoaded, setIsLoaded] = useState(false);

	useEffect(() => {
		let active = true;
		getFreelancerLanguages()
			.then((saved) => {
				if (active) {
					setLanguages(saved.languages.map(({ language, proficiency_level }) => ({
						language,
						proficiency: proficiency_level,
					})));
					setIsLoaded(true);
				}
			})
			.catch((error) => {
				if (active) onError(getApiErrorMessage(error, "Could not load your saved languages."));
			});
		return () => {
			active = false;
		};
	}, [onError]);

	const save = useCallback(async () => {
		if (!isLoaded) throw new Error("Your saved languages are still loading.");
		if (languages.some((entry) => !entry.language || !entry.proficiency)) {
			throw new Error("Choose a language and proficiency for each entry or remove the incomplete entry.");
		}
		const languageNames = languages.map((entry) => entry.language.toLowerCase());
		if (new Set(languageNames).size !== languageNames.length) {
			throw new Error("Remove duplicate language entries.");
		}
		await saveFreelancerLanguages(languages.map((entry) => ({
			language: entry.language,
			proficiency_level: entry.proficiency,
		})));
	}, [isLoaded, languages]);

	useEffect(() => {
		registerSave(4, save);
	}, [registerSave, save]);

	const languageOptions = [
		"English",
		"Spanish",
		"French",
		"German",
		"Chinese",
		"Japanese",
		"Korean",
		"Arabic",
		"Portuguese",
		"Russian",
		"Italian",
		"Hindi",
		"Yoruba",
		"Igbo",
		"Hausa",
		"Swahili",
	];

	const proficiencyLevels = [
		"Basic",
		"Conversational",
		"Fluent",
		"Native/Bilingual",
	];

	const addLanguage = () => {
		setLanguages([...languages, { language: "", proficiency: "" }]);
	};

	const removeLanguage = (index: number) => {
		setLanguages(languages.filter((_, i) => i !== index));
	};

	const updateLanguage = (
		index: number,
		field: "language" | "proficiency",
		value: string,
	) => {
		const newLanguages = [...languages];
		newLanguages[index][field] = value;
		setLanguages(newLanguages);
	};

	return (
		<div>
			<h2 data-onboarding-intro="true" className="text-2xl font-bold mb-2">What Languages Do You Speak?</h2>
			<p data-onboarding-intro="true" className="text-gray-600 mb-8 max-md:text-sm">
				Let clients know what languages you're comfortable working in. This
				helps improve communication and matching with international projects.
			</p>

			{/* Language Section */}
			<div className="mb-6">
				<div className="flex justify-between items-center mb-4">
					<h3 className="font-semibold text-lg">Your languages</h3>
					<button
						type="button" disabled={!isLoaded} onClick={addLanguage}
						className="flex items-center gap-2 bg-[#6A0DAD] text-white rounded-xl px-4 py-3 text-sm font-medium hover:bg-[#580b91] transition-colors disabled:opacity-50"
					>
						<Plus size={18} /> Add Language
					</button>
				</div>

				{isLoaded && languages.length === 0 && (
        <motion.div initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-2xl border border-dashed border-purple-200 bg-purple-50/30 p-10 text-center mb-5">
            <Globe2 size={36} className="mx-auto mb-4 text-[#6A0DAD]" />
            <h4 className="font-semibold">Connect beyond borders</h4>
            <p className="text-sm text-gray-500 mt-2">
                Add the languages you speak and your proficiency level.
            </p>
            <button type="button" onClick={addLanguage}
                className="mt-5 text-[#6A0DAD] font-medium">
                + Add your first language
            </button>
        </motion.div>
    )}
    {/* Language Entries */}
				<div className="space-y-6">
					{languages.map((lang, index) => (
						<div key={index} className="relative rounded-2xl border border-gray-200 bg-white p-6 pt-10">
							{/* Remove Button - positioned at top right */}
							<button
								type="button" onClick={() => removeLanguage(index)}
								className="absolute top-2 right-3 p-2 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
								title="Remove language"
							>
								<Trash2 size={17} />
							</button>

							<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
								{/* Language Select */}
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-2">
										Language
									</label>
									<div className="relative">
										<Autocomplete
        options={Array.from(new Set([...languageOptions, ...(lang.language ? [lang.language] : [])]))}
        value={lang.language || null}
        onChange={(_, value) => updateLanguage(index, "language", value || "")}
        renderInput={(params) => (
            <TextField {...params} placeholder="Language"
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px" } }}
            />
        )}
    />

									</div>
								</div>

								{/* Proficiency Select */}
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-2">
										Proficiency
									</label>
									<div className="relative">
										<Autocomplete
        options={Array.from(new Set([...proficiencyLevels, ...(lang.proficiency ? [lang.proficiency] : [])]))}
        value={lang.proficiency || null}
        onChange={(_, value) => updateLanguage(index, "proficiency", value || "")}
        renderInput={(params) => (
            <TextField {...params} placeholder="Proficiency"
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px" } }}
            />
        )}
    />

									</div>
								</div>
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	);
};

export default LanguageStep;
