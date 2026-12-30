import AllnovaPremiumSelect from "../../../../../../../../shared/ui/PremiumSelect";
import React from "react";
import { Plus, X } from "lucide-react";
import {
	clientLanguageProficiencyLevels,
	type LanguageItem,
} from "../../../../../services/client-profile.service";

interface LanguageStepProps {
	languages: LanguageItem[];
	setLanguages: React.Dispatch<React.SetStateAction<LanguageItem[]>>;
	disabled: boolean;
}

const LanguageStep: React.FC<LanguageStepProps> = ({
	languages,
	setLanguages,
	disabled,
}) => {
	const commonLanguages = [
		"English",
                "Yoruba",
                "Igbo",
                "Hausa",
                "Swahili",
		"Spanish",
		"French",
		"German",
		"Chinese (Mandarin)",
		"Japanese",
		"Korean",
		"Arabic",
		"Portuguese",
		"Russian",
		"Italian",
		"Dutch",
		"Hindi",
		"Turkish",
	];

	const handleAddLanguage = () => {
		const newLanguage: LanguageItem = {
			language: "",
			proficiency_level: "",
		};
		setLanguages((currentLanguages) => [...currentLanguages, newLanguage]);
	};

	const handleRemoveLanguage = (index: number) => {
		setLanguages((currentLanguages) => {
			const remainingLanguages = currentLanguages.filter((_, i) => i !== index);
			return remainingLanguages.length > 0
				? remainingLanguages
				: [{ language: "", proficiency_level: "" }];
		});
	};

	const handleLanguageChange = (
		index: number,
		field: keyof LanguageItem,
		value: string,
	) => {
		setLanguages(
			(currentLanguages) =>
				currentLanguages.map((lang, i) =>
					i === index ? { ...lang, [field]: value } : lang,
				),
		);
	};

	return (
		<div className="space-y-6">
			<div>
				<h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">
					What Languages Do You Speak?
				</h2>
				<p className="text-sm text-gray-600">
					Help talent understand the languages you prefer to work in.
				</p>
			</div>

			<div className="space-y-4">
				<div className="flex items-center justify-between mb-4">
					<h3 className="text-base font-semibold text-gray-900">Language</h3>
					<button
						onClick={handleAddLanguage}
						disabled={disabled}
						className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition"
					>
						<Plus className="w-4 h-4" />
						Add Language
					</button>
				</div>

				{languages.map((lang, index) => (
					<div key={index} className="grid grid-cols-2 gap-4">
						{/* Language Dropdown */}
						<div>
							{index === 0 && (
								<label className="block text-sm font-medium text-gray-700 mb-2">
									Language
								</label>
							)}
							<div className="relative">
								<AllnovaPremiumSelect
									value={lang.language}
									onChange={(e) => handleLanguageChange(index, "language", e.target.value)}
									disabled={disabled}
									className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent bg-white appearance-none cursor-pointer"
									style={{
										backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23666' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
										backgroundRepeat: 'no-repeat',
										backgroundPosition: 'right 1rem center',
										backgroundSize: '12px',
									}}
								>
									<option value="">Search & Select</option>
									{lang.language &&
										!commonLanguages.includes(lang.language) && (
											<option value={lang.language}>{lang.language}</option>
										)}
									{commonLanguages.map((language) => (
										<option
											key={language}
											value={language}
											disabled={languages.some(
												(item, itemIndex) =>
													itemIndex !== index &&
													item.language.toLocaleLowerCase() ===
														language.toLocaleLowerCase(),
											)}
										>
											{language}
										</option>
									))}
								</AllnovaPremiumSelect>
							</div>
						</div>

						{/* Proficiency Dropdown */}
						<div>
							{index === 0 && (
								<label className="block text-sm font-medium text-gray-700 mb-2">
									Proficiency
								</label>
							)}
							<div className="relative flex gap-2">
								<AllnovaPremiumSelect
									value={lang.proficiency_level}
									onChange={(e) => handleLanguageChange(index, "proficiency_level", e.target.value)}
									disabled={disabled}
									className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent bg-white appearance-none cursor-pointer"
									style={{
										backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23666' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
										backgroundRepeat: 'no-repeat',
										backgroundPosition: 'right 1rem center',
										backgroundSize: '12px',
									}}
								>
									<option value="">My level is</option>
									{clientLanguageProficiencyLevels.map((level) => (
										<option key={level} value={level}>
											{level}
										</option>
									))}
								</AllnovaPremiumSelect>
								{(languages.length > 1 ||
									lang.language ||
									lang.proficiency_level) && (
									<button
										onClick={() => handleRemoveLanguage(index)}
										disabled={disabled}
										className="p-3 text-gray-400 hover:text-red-500 transition"
										aria-label="Remove language"
									>
										<X className="w-5 h-5" />
									</button>
								)}
							</div>
						</div>
					</div>
				))}
			</div>
		</div>
	);
};

export default LanguageStep;
