import React, { useCallback, useEffect, useState } from "react";
import { X } from "lucide-react";
import ModernSelect from "../../../../../components/ui/ModernSelect";
import {
	getFreelancerTools,
	saveFreelancerTools,
} from "../../../../../services/freelancer-onboarding.service";
import { getApiErrorMessage } from "../../../../../utils/apiError";
import type { FreelancerOnboardingStepProps } from "./types";

interface Tool {
	name: string;
	proficiency: string;
}

const ToolsStep = ({ registerSave, onError }: FreelancerOnboardingStepProps) => {
	const [toolInput, setToolInput] = useState("");
	const [tools, setTools] = useState<Tool[]>([]);
	const [isLoaded, setIsLoaded] = useState(false);

	useEffect(() => {
		let active = true;
		getFreelancerTools()
			.then((saved) => {
				if (active) {
					setTools(saved.tools.map(({ name, proficiency_level }) => ({
						name,
						proficiency: proficiency_level,
					})));
				}
			})
			.catch((error) => {
				if (active) onError(getApiErrorMessage(error, "Could not load your saved tools."));
			})
			.finally(() => {
				if (active) setIsLoaded(true);
			});
		return () => {
			active = false;
		};
	}, [onError]);

	const save = useCallback(async () => {
		if (!isLoaded) throw new Error("Your saved tools are still loading.");
		if (tools.some((tool) => !tool.name.trim() || !tool.proficiency)) {
			throw new Error("Choose a proficiency level for each tool or remove the incomplete tool.");
		}
		await saveFreelancerTools(tools.map((tool) => ({
			name: tool.name.trim(),
			proficiency_level: tool.proficiency,
		})));
	}, [isLoaded, tools]);

	useEffect(() => {
		registerSave(2, save);
	}, [registerSave, save]);

	const addTool = () => {
		if (
			toolInput.trim() &&
			!tools.some((tool) => tool.name.toLowerCase() === toolInput.trim().toLowerCase())
		) {
			setTools([...tools, { name: toolInput, proficiency: "" }]);
			setToolInput("");
		}
	};

	const removeTool = (index: number) => {
		setTools(tools.filter((_, i) => i !== index));
	};

	const updateProficiency = (index: number, proficiency: string) => {
		const newTools = [...tools];
		newTools[index].proficiency = proficiency;
		setTools(newTools);
	};

	return (
		<div>
			<h2 data-onboarding-intro="true" className="text-2xl font-bold mb-2">What tools do you use?</h2>
			<p data-onboarding-intro="true" className="text-gray-600 mb-8">
				List the software, frameworks, and technologies you're proficient with
			</p>

			{/* Add Tools Input */}
			<div className="mb-6">
				<label className="block font-medium mb-3">
					Add Tools & Technologies
				</label>
				<div className="flex gap-3">
					<input
						type="text"
						value={toolInput}
						onChange={(e) => setToolInput(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === "Enter") {
								e.preventDefault();
								addTool();
							}
						}}
						placeholder="e.g., Figma, Adobe Creative Suite, AWS"
						className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A0DAD]"
					/>
					<button
						type="button" onClick={addTool}
						className="px-6 py-3 bg-[#6A0DAD] text-white rounded-lg font-semibold hover:bg-[#5a0b92]"
					>
						+
					</button>
				</div>
			</div>

			{/* Tools List */}
			<div className="space-y-4">
				{tools.map((tool, index) => (
					<div key={tool.name} className="p-4 border border-gray-200 rounded-2xl bg-white transition-shadow hover:shadow-sm">
						<div className="flex items-center justify-between mb-3">
							<h3 className="font-semibold text-lg">{tool.name}</h3>
							<button
								type="button" onClick={() => removeTool(index)}
								className="text-gray-400 hover:text-gray-600"
							>
								<X className="w-5 h-5" />
							</button>
						</div>

						<div>
							<label className="block text-sm font-medium text-gray-700 mb-2">
								Proficiency Level
							</label>
							<div className="relative">
								<ModernSelect
    value={tool.proficiency}
    onChange={(value) => updateProficiency(index, value)}
    placeholder="Select proficiency"
    label={`Proficiency level for ${tool.name}`}
    options={[
        { value: "Beginner", label: "Beginner", description: "Basic knowledge", level: 1 },
        { value: "Intermediate", label: "Intermediate", description: "Comfortable with everyday tasks", level: 2 },
        { value: "Advanced", label: "Advanced", description: "Strong practical experience", level: 3 },
        { value: "Expert", label: "Expert", description: "Extensive knowledge and mastery", level: 4 },
    ]}
/>
							</div>
						</div>
					</div>
				))}
			</div>
		</div>
	);
};

export default ToolsStep;
