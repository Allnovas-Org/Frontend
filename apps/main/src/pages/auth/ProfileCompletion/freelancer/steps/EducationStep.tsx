import { createPortal } from "react-dom";
import AllnovaPremiumSelect from "../../../../../../../../shared/ui/PremiumSelect";
import React, { useCallback, useEffect, useState } from "react";
import { X, Upload, GraduationCap } from "lucide-react";
import {
	deleteFreelancerEducation,
	getFreelancerEducation,
	saveFreelancerEducation,
	updateFreelancerEducation,
	type FreelancerEducation as SavedEducation,
} from "../../../../../services/freelancer-onboarding.service";
import { getApiErrorMessage } from "../../../../../utils/apiError";
import type { FreelancerOnboardingStepProps } from "./types";

interface Education {
	id?: number;
	institution: string;
	degree: string;
	isCurrentlyStudying: boolean;
	startMonth: string;
	startYear: string;
	endMonth: string;
	endYear: string;
	certificate?: File | null;
	has_certificate?: boolean;
}

const months = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December",
];

const blankEducation = (): Education => ({
	institution: "",
	degree: "",
	isCurrentlyStudying: false,
	startMonth: "",
	startYear: "",
	endMonth: "",
	endYear: "",
	certificate: null,
});

const dateParts = (date: string) => {
	const [year, month] = date.split("-");
	return { year, month: Number(month) };
};

const EducationStep = ({ registerSave, onError }: FreelancerOnboardingStepProps) => {
	const [showAddModal, setShowAddModal] = useState(false);
	const [educations, setEducations] = useState<Education[]>([]);
	const [currentEducation, setCurrentEducation] = useState<Education>(blankEducation);
	const [isLoaded, setIsLoaded] = useState(false);
	const [formError, setFormError] = useState("");

	useEffect(() => {
		let active = true;
		getFreelancerEducation()
			.then((saved) => {
				if (active) {
					setEducations(saved.map((entry: SavedEducation) => {
						const start = dateParts(entry.start_date);
						const end = dateParts(entry.end_date);
						return {
							id: entry.id,
							institution: entry.name,
							degree: entry.degree,
							isCurrentlyStudying: entry.cs,
							startMonth: months[start.month - 1] ?? "",
							startYear: start.year,
							endMonth: entry.cs ? "" : months[end.month - 1] ?? "",
							endYear: entry.cs ? "" : end.year,
							has_certificate: entry.has_certificate,
						};
					}));
					setIsLoaded(true);
				}
			})
			.catch((error) => {
				if (active) onError(getApiErrorMessage(error, "Could not load your education records."));
			});
		return () => {
			active = false;
		};
	}, [onError]);

	const save = useCallback(async () => {
		if (!isLoaded) throw new Error("Your education records are still loading.");
		for (const education of educations) {
			if (!education.institution.trim() || !education.degree.trim()) {
				throw new Error("Each education record requires an institution and degree.");
			}
			if (!education.startMonth || !education.startYear) {
				throw new Error("Choose a start month and year for each education record.");
			}
			if (!education.isCurrentlyStudying && (!education.endMonth || !education.endYear)) {
				throw new Error("Choose an end month and year, or mark the record as currently studying.");
			}
			const start = `${education.startYear}-${String(months.indexOf(education.startMonth) + 1).padStart(2, "0")}-01`;
			const end = education.isCurrentlyStudying
				? new Date().toISOString().slice(0, 10)
				: `${education.endYear}-${String(months.indexOf(education.endMonth) + 1).padStart(2, "0")}-01`;
			if (start > end) throw new Error("An education end date cannot be before its start date.");

			const payload = new FormData();
			payload.append("name", education.institution.trim());
			payload.append("degree", education.degree.trim());
			payload.append("cs", String(education.isCurrentlyStudying));
			payload.append("start_date", start);
			payload.append("end_date", end);
			if (education.certificate) payload.append("certificate", education.certificate);
			if (education.id) {
				await updateFreelancerEducation(education.id, payload);
			} else {
				await saveFreelancerEducation(payload);
			}
		}
		const saved = await getFreelancerEducation();
		setEducations(saved.map((entry) => {
			const start = dateParts(entry.start_date);
			const end = dateParts(entry.end_date);
			return {
				id: entry.id,
				institution: entry.name,
				degree: entry.degree,
				isCurrentlyStudying: entry.cs,
				startMonth: months[start.month - 1] ?? "",
				startYear: start.year,
				endMonth: entry.cs ? "" : months[end.month - 1] ?? "",
				endYear: entry.cs ? "" : end.year,
				has_certificate: entry.has_certificate,
			};
		}));
	}, [educations, isLoaded]);

	useEffect(() => {
		registerSave(3, save);
	}, [registerSave, save]);

	const years = Array.from({ length: 50 }, (_, i) =>
		(new Date().getFullYear() - i).toString(),
	);

	const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files && e.target.files[0]) {
			setCurrentEducation({
				...currentEducation,
				certificate: e.target.files[0],
			});
		}
	};

	const handleAddEducation = () => {
		if (
			!currentEducation.institution.trim() ||
			!currentEducation.degree.trim() ||
			!currentEducation.startMonth ||
			!currentEducation.startYear ||
			(!currentEducation.isCurrentlyStudying &&
				(!currentEducation.endMonth || !currentEducation.endYear))
		) {
			setFormError("Complete the required education details and dates.");
			return;
		}
		const updated = currentEducation.id
			? educations.map((education) =>
				education.id === currentEducation.id ? currentEducation : education,
			)
			: [...educations, currentEducation];
		const duplicate = updated.some((education, index) =>
			index !== updated.indexOf(currentEducation) &&
			education.institution.toLowerCase() === currentEducation.institution.toLowerCase() &&
			education.degree.toLowerCase() === currentEducation.degree.toLowerCase() &&
			education.startYear === currentEducation.startYear &&
			education.startMonth === currentEducation.startMonth &&
			education.isCurrentlyStudying === currentEducation.isCurrentlyStudying &&
			education.endYear === currentEducation.endYear &&
			education.endMonth === currentEducation.endMonth,
		);
		if (duplicate) {
			setFormError("This education record is already in the list.");
			return;
		}
		setEducations(updated);
		setFormError("");
		setShowAddModal(false);
		setCurrentEducation(blankEducation());
	};

	const handleDeleteEducation = async (education: Education, index: number) => {
		try {
			if (education.id) await deleteFreelancerEducation(education.id);
			setEducations((items) => items.filter((_, itemIndex) => itemIndex !== index));
		} catch (error) {
			onError(getApiErrorMessage(error, "Could not delete this education record."));
		}
	};

	return (
		<div>
			<h2 data-onboarding-intro="true" className="text-2xl font-bold mb-2">Education & Certifications</h2>
			<p data-onboarding-intro="true" className="text-gray-600 mb-8">
				Add your educational background and professional certifications
			</p>

			{/* Education Section */}
			<div className="mb-8">
				<div className="flex justify-between items-center mb-4">
					<h3 className="font-semibold text-lg">Education</h3>
					<button
						onClick={() => setShowAddModal(true)}
						className="flex items-center gap-2 text-[#6A0DAD] font-medium hover:underline"
					>
						<span>+</span> Add Education
					</button>
				</div>

				{educations.length === 0 ? (
					<div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
						<GraduationCap className="w-12 h-12 text-gray-400 mx-auto mb-3" />
						<p className="text-gray-600 font-medium mb-1">No education added</p>
						<p className="text-gray-400 text-sm">
							Add your degrees and educational background
						</p>
					</div>
				) : (
					<div className="space-y-4">
						{educations.map((edu, index) => (
							<div
								key={edu.id ?? index}
								className="p-4 border border-gray-200 rounded-lg"
							>
								<div className="flex justify-between">
									<div>
										<h4 className="font-semibold">{edu.degree}</h4>
										<p className="text-gray-600">{edu.institution}</p>
										<p className="text-sm text-gray-500">
											{edu.startMonth} {edu.startYear} -{" "}
											{edu.isCurrentlyStudying
												? "Present"
												: `${edu.endMonth} ${edu.endYear}`}
										</p>
										{edu.has_certificate && (
											<p className="text-xs text-gray-500 mt-1">Certificate stored privately</p>
										)}
									</div>
									<div className="flex items-start gap-3">
										<button
											onClick={() => {
												setCurrentEducation({ ...edu, certificate: null });
												setFormError("");
												setShowAddModal(true);
											}}
											className="text-sm text-[#6A0DAD] hover:underline"
										>
											Edit
										</button>
										<button
											onClick={() => void handleDeleteEducation(edu, index)}
											className="text-gray-400 hover:text-gray-600"
											aria-label={`Delete ${edu.degree} education record`}
										>
											<X className="w-5 h-5" />
										</button>
									</div>
								</div>
							</div>
						))}
					</div>
				)}
			</div>

			{/* Add Education Modal */}
			{showAddModal && createPortal(
				<div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[300] p-3">
					<div className="bg-white rounded-2xl p-6 max-w-2xl w-full overflow-y-auto overscroll-contain shadow-2xl" style={{ maxHeight: "calc(100dvh - 24px)", minHeight: 0 }}>
						<div className="flex justify-between items-center mb-6">
							<h3 className="text-2xl font-bold">
								{currentEducation.id ? "Edit your Education History" : "Add your Education History"}
							</h3>
							<button onClick={() => setShowAddModal(false)}>
								<X className="w-6 h-6" />
							</button>
						</div>

						<div className="space-y-4">
							{formError && (
								<p role="alert" className="text-sm text-red-600">{formError}</p>
							)}
							{/* Institution Name */}
							<div>
								<label className="block text-sm font-medium mb-2">
									Institution Name
								</label>
								<input
									type="text"
									value={currentEducation.institution}
									onChange={(e) =>
										setCurrentEducation({
											...currentEducation,
											institution: e.target.value,
										})
									}
									placeholder="Enter Institution Name"
									className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A0DAD]"
								/>
							</div>

							{/* Degree */}
							<div>
								<label className="block text-sm font-medium mb-2">
									Degree / Certification Title
								</label>
								<input
									type="text"
									value={currentEducation.degree}
									onChange={(e) =>
										setCurrentEducation({
											...currentEducation,
											degree: e.target.value,
										})
									}
									placeholder="Enter Degree/ Certification Title"
									className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A0DAD]"
								/>
							</div>

							{/* Currently Studying */}
							<label className="flex items-center gap-2 cursor-pointer">
								<input
									type="checkbox"
									checked={currentEducation.isCurrentlyStudying}
									onChange={(e) =>
										setCurrentEducation({
											...currentEducation,
											isCurrentlyStudying: e.target.checked,
										})
									}
									className="w-4 h-4 accent-[#6A0DAD] text-[#6A0DAD] border-gray-300 rounded focus:ring-[#6A0DAD]"
								/>
								<span className="text-sm font-medium">Currently Studying?</span>
							</label>

							{/* Start Date */}
							<div>
								<label className="block text-sm font-medium mb-2">
									Start Date
								</label>
								<div className="grid grid-cols-2 gap-3">
									<AllnovaPremiumSelect
										value={currentEducation.startMonth}
										onChange={(e) =>
											setCurrentEducation({
												...currentEducation,
												startMonth: e.target.value,
											})
										}
										className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A0DAD]"
									>
										<option value="">Month</option>
										{months.map((m) => (
											<option key={m} value={m}>
												{m}
											</option>
										))}
									</AllnovaPremiumSelect>
									<AllnovaPremiumSelect
										value={currentEducation.startYear}
										onChange={(e) =>
											setCurrentEducation({
												...currentEducation,
												startYear: e.target.value,
											})
										}
										className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A0DAD]"
									>
										<option value="">Year</option>
										{years.map((y) => (
											<option key={y} value={y}>
												{y}
											</option>
										))}
									</AllnovaPremiumSelect>
								</div>
							</div>

							{/* End Date */}
							{!currentEducation.isCurrentlyStudying && (
								<div>
									<label className="block text-sm font-medium mb-2">
										End Date
									</label>
									<div className="grid grid-cols-2 gap-3">
										<AllnovaPremiumSelect
											value={currentEducation.endMonth}
											onChange={(e) =>
												setCurrentEducation({
													...currentEducation,
													endMonth: e.target.value,
												})
											}
											className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A0DAD]"
										>
											<option value="">Month</option>
											{months.map((m) => (
												<option key={m} value={m}>
													{m}
												</option>
											))}
										</AllnovaPremiumSelect>
										<AllnovaPremiumSelect
											value={currentEducation.endYear}
											onChange={(e) =>
												setCurrentEducation({
													...currentEducation,
													endYear: e.target.value,
												})
											}
											className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A0DAD]"
										>
											<option value="">Year</option>
											{years.map((y) => (
												<option key={y} value={y}>
													{y}
												</option>
											))}
										</AllnovaPremiumSelect>
									</div>
								</div>
							, document.body)}

							{/* Upload Certificate */}
							<div>
								<label className="block text-sm font-medium mb-2">
									Upload Certificate (Optional)
								</label>
								<div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center">
									<Upload className="w-6 h-6 text-[#6A0DAD] mx-auto mb-2" />
									<p className="text-gray-600 mb-1">
										Drag your file here, or{" "}
										<label className="text-[#6A0DAD] font-semibold cursor-pointer hover:underline">
											browse
											<input
												type="file"
												onChange={handleFileUpload}
												className="hidden"
												accept=".pdf,.jpg,.jpeg,.png"
											/>
										</label>
									</p>
									<p className="text-xs text-gray-400">Supports PDF, JPG and PNG up to 5MB</p>
								</div>
							</div>

							{/* Add Button */}
							<button
								onClick={handleAddEducation}
								disabled={
									!currentEducation.institution || !currentEducation.degree
								}
								className={`w-full py-3 rounded-lg font-semibold ${
									currentEducation.institution && currentEducation.degree
										? "bg-[#6A0DAD] text-white hover:bg-[#5a0b92]"
										: "bg-gray-200 text-gray-400 cursor-not-allowed"
								}`}
							>
								{currentEducation.id ? "Save changes" : "Add"}
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default EducationStep;
