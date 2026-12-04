import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Upload, User, MapPin, Phone, CheckCircle } from "lucide-react";
import {
	getFreelancerVerification,
	saveFreelancerVerification,
} from "../../../../../services/freelancer-onboarding.service";
import { getApiErrorMessage } from "../../../../../utils/apiError";
import { useAuthStore } from "../../../../../store/useAuthStore";
import type { FreelancerOnboardingStepProps } from "./types";

const VerificationStep = ({ registerSave, onError }: FreelancerOnboardingStepProps) => {
	const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
	const [governmentId, setGovernmentId] = useState<File | null>(null);
	const [addressDocument, setAddressDocument] = useState<File | null>(null);
	const [phone, setPhone] = useState("");
	const [hasProfilePhoto, setHasProfilePhoto] = useState(false);
	const [hasGovernmentId, setHasGovernmentId] = useState(false);
	const [hasAddressDocument, setHasAddressDocument] = useState(false);
	const [isLoaded, setIsLoaded] = useState(false);
	const avatar = useAuthStore((state) => state.user?.avatar);
	const fetchUser = useAuthStore((state) => state.fetchUser);

	useEffect(() => {
		let active = true;
		getFreelancerVerification()
			.then((saved) => {
				if (!active) return;
				setPhone(saved.phone ?? "");
				setHasProfilePhoto(saved.has_profile_photo);
				setHasGovernmentId(saved.has_government_id);
				setHasAddressDocument(saved.has_address_document);
			})
			.catch((error) => {
				if (active) onError(getApiErrorMessage(error, "Could not load your verification details."));
			})
			.finally(() => {
				if (active) setIsLoaded(true);
			});
		return () => {
			active = false;
		};
	}, [onError]);

	const photoPreview = useMemo(
		() => profilePhoto ? URL.createObjectURL(profilePhoto) : avatar,
		[avatar, profilePhoto],
	);
	useEffect(() => {
		return () => {
			if (photoPreview?.startsWith("blob:")) URL.revokeObjectURL(photoPreview);
		};
	}, [photoPreview]);

	const save = useCallback(async () => {
		if (!isLoaded) throw new Error("Your verification details are still loading.");
		const formData = new FormData();
		if (profilePhoto) formData.append("profile_photo", profilePhoto);
		if (governmentId) formData.append("gov_id", governmentId);
		if (addressDocument) formData.append("add_ver", addressDocument);
		if (phone.trim()) formData.append("phone", phone.trim());
		const saved = await saveFreelancerVerification(formData);
		setHasProfilePhoto(saved.has_profile_photo);
		setHasGovernmentId(saved.has_government_id);
		setHasAddressDocument(saved.has_address_document);
		setProfilePhoto(null);
		setGovernmentId(null);
		setAddressDocument(null);
		await fetchUser();
	}, [addressDocument, fetchUser, governmentId, isLoaded, phone, profilePhoto]);

	useEffect(() => {
		registerSave(6, save);
	}, [registerSave, save]);

	return (
		<div>
			<h2 className="text-2xl font-bold mb-2">Verify your identity</h2>
			<p className="text-gray-600 mb-8">
				Add the requested details to build trust. Uploaded documents are private
				and do not automatically approve your identity.
			</p>

			<div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
				<div className="flex items-start gap-4">
					<div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center shrink-0">
						<User className="w-6 h-6 text-gray-600" />
					</div>
					<div className="flex-1">
						<h3 className="font-semibold text-lg mb-1">Profile Photo</h3>
						<p className="text-gray-600 text-sm mb-4">
							Upload a professional photo of yourself
						</p>
						<div className="flex items-center gap-4">
							<div className="w-16 h-16 bg-gray-100 rounded-full overflow-hidden flex items-center justify-center">
								{photoPreview ? (
									<img src={photoPreview} alt="Profile preview" className="w-full h-full object-cover" />
								) : (
									<User className="w-8 h-8 text-gray-400" />
								)}
							</div>
							<label className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium cursor-pointer hover:bg-gray-50 flex items-center gap-2">
								<Upload className="w-4 h-4" />
								{profilePhoto ? profilePhoto.name : "Upload Photo"}
								<input
									type="file"
									accept=".jpg,.jpeg,.png"
									onChange={(event) => setProfilePhoto(event.target.files?.[0] ?? null)}
									className="hidden"
								/>
							</label>
							{hasProfilePhoto && <CheckCircle className="w-5 h-5 text-green-500" aria-label="Profile photo saved" />}
						</div>
						<p className="text-xs text-gray-400 mt-2">JPG or PNG up to 5MB</p>
					</div>
				</div>
			</div>

			<h3 className="font-semibold text-lg mb-4">Identity Verification</h3>
			<div className="space-y-4">
				<div className="bg-white border border-gray-200 rounded-xl p-6">
					<div className="flex items-center justify-between gap-4">
						<div className="flex items-center gap-4">
							<div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
								<User className="w-5 h-5 text-gray-600" />
							</div>
							<div>
								<h4 className="font-semibold">Government ID</h4>
								<p className="text-sm text-gray-600">
									PDF, JPG or PNG up to 5MB
								</p>
							</div>
						</div>
						<label className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 cursor-pointer">
							{governmentId?.name ?? (hasGovernmentId ? "Replace ID" : "Upload ID")}
							<input
								type="file"
								accept=".pdf,.jpg,.jpeg,.png"
								onChange={(event) => setGovernmentId(event.target.files?.[0] ?? null)}
								className="hidden"
							/>
						</label>
					</div>
				</div>

				<div className="bg-white border border-gray-200 rounded-xl p-6">
					<div className="flex items-center justify-between gap-4">
						<div className="flex items-center gap-4">
							<div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
								<MapPin className="w-5 h-5 text-gray-600" />
							</div>
							<div>
								<h4 className="font-semibold">Address Verification</h4>
								<p className="text-sm text-gray-600">
									PDF, JPG or PNG up to 5MB
								</p>
							</div>
						</div>
						<label className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 cursor-pointer">
							{addressDocument?.name ?? (hasAddressDocument ? "Replace Document" : "Upload Document")}
							<input
								type="file"
								accept=".pdf,.jpg,.jpeg,.png"
								onChange={(event) => setAddressDocument(event.target.files?.[0] ?? null)}
								className="hidden"
							/>
						</label>
					</div>
				</div>

				<div className="bg-white border border-gray-200 rounded-xl p-6">
					<div className="flex items-center gap-4">
						<div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
							<Phone className="w-5 h-5 text-gray-600" />
						</div>
						<div className="flex-1">
							<label htmlFor="freelancer-verification-phone" className="font-semibold">
								Phone Number
							</label>
							<input
								id="freelancer-verification-phone"
								type="tel"
								value={phone}
								onChange={(event) => setPhone(event.target.value)}
								placeholder="+12025550123"
								className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg"
							/>
							<p className="text-xs text-gray-500 mt-1">
								Saved as contact information only; SMS verification is not available.
							</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default VerificationStep;
