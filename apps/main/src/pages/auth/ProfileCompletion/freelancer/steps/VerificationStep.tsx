import { useQueryClient } from "@tanstack/react-query";
import { useFreelancerPhoto } from "../../../../../hooks/useFreelancerPhoto";
import React, { useCallback, useEffect, useState } from "react";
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
        const [failedPreview, setFailedPreview] = useState<string | null>(null);

        const selectFile = (
                event: React.ChangeEvent<HTMLInputElement>,
                setter: (file: File | null) => void,
                allowPdf = false,
        ) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                const allowed = allowPdf
                        ? /\.(pdf|jpe?g|png)$/i
                        : /\.(jpe?g|png)$/i;
                if (!allowed.test(file.name)) {
                        onError("Please select a supported file format.");
                        return;
                }
                if (file.size > 5 * 1024 * 1024) {
                        onError("Your file must not exceed 5MB.");
                        return;
                }
                setFailedPreview(null);
                setter(file);
        };
	const userId = useAuthStore((state) => state.user?.id);
        const queryClient = useQueryClient();
        const photoQuery = useFreelancerPhoto(userId);
        const [selectedPreview, setSelectedPreview] = useState<{
                file: File;
                url: string;
        } | null>(null);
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

	useEffect(() => {
                if (!profilePhoto) {
                        setSelectedPreview(null);
                        return;
                }

                const url = URL.createObjectURL(profilePhoto);
                setSelectedPreview({ file: profilePhoto, url });

                return () => URL.revokeObjectURL(url);
        }, [profilePhoto]);

        const photoPreview = profilePhoto
                ? selectedPreview?.file === profilePhoto
                        ? selectedPreview.url
                        : null
                : photoQuery.photo;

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
		if (userId && profilePhoto) {
                        await queryClient.invalidateQueries({
                                queryKey: ["freelancer-profile-photo", userId],
                        });
                }

                setFailedPreview(null);
                setProfilePhoto(null);
		setGovernmentId(null);
		setAddressDocument(null);
		await fetchUser();
	}, [addressDocument, fetchUser, governmentId, isLoaded, phone, profilePhoto, queryClient, userId]);

	useEffect(() => {
		registerSave(6, save);
	}, [registerSave, save]);

	return (
		<div>
			<h2 data-onboarding-intro="true" className="text-2xl font-bold mb-2">Verify your identity</h2>
			<p data-onboarding-intro="true" className="text-gray-600 mb-8">
				Add the requested details to build trust. Uploaded documents are private
				and do not automatically approve your identity.
			</p>

			<div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 mb-6">
				<div className="flex items-start gap-4">
					<div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center shrink-0">
						<User className="w-6 h-6 text-[#6A0DAD]" />
					</div>
					<div className="flex-1 min-w-0">
						<h3 className="font-semibold text-lg mb-1">Profile Photo</h3>
						<p className="text-gray-600 text-sm mb-4">
							Upload a professional photo of yourself
						</p>
						<div className="flex items-center gap-4">
							<div className="w-24 h-24 shrink-0 border-2 border-purple-100 bg-purple-50 rounded-full overflow-hidden flex items-center justify-center">
								{photoPreview && failedPreview !== photoPreview ? (
									<img onError={() => setFailedPreview(photoPreview)} src={photoPreview} alt="Profile preview" className="w-full h-full object-cover" />
								) : (
									<User className="w-8 h-8 text-gray-400" />
								)}
							</div>
							<label className="px-4 py-2.5 border border-purple-200 text-[#6A0DAD] rounded-xl text-sm font-medium cursor-pointer hover:bg-purple-50 flex items-center gap-2">
								<Upload className="w-4 h-4" />
								{profilePhoto || hasProfilePhoto ? "Change Photo" : "Upload Photo"}
								<input
									type="file"
									accept=".jpg,.jpeg,.png"
									disabled={!isLoaded} onChange={(event) => selectFile(event, setProfilePhoto)}
									className="hidden"
								/>
							</label>
							{hasProfilePhoto && !profilePhoto && <CheckCircle className="w-5 h-5 text-green-500" aria-label="Profile photo saved" />}
						</div>
						<p className="text-xs text-gray-400 mt-2">JPG or PNG up to 5MB</p>
                                                {profilePhoto && <p className="text-sm text-[#6A0DAD] mt-2 break-all">Selected: {profilePhoto.name} — save to upload</p>}
                                                {hasProfilePhoto && !profilePhoto && <p className="text-xs text-green-700 mt-2">Profile photo saved</p>}
                                                {!profilePhoto && hasProfilePhoto && !photoPreview && photoQuery.isFetching && (
                                                        <p role="status" className="text-xs text-gray-500 mt-2">
                                                                Loading your saved photo...
                                                        </p>
                                                )}

                                                {!profilePhoto && hasProfilePhoto && !photoQuery.isFetching &&
                                                        (!photoPreview || failedPreview === photoPreview) && (
                                                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-amber-700">
                                                                <span>Could not load your saved photo.</span>
                                                                <button
                                                                        type="button"
                                                                        className="font-semibold text-[#6A0DAD] underline"
                                                                        onClick={() => {
                                                                                setFailedPreview(null);
                                                                                void photoQuery.refetch();
                                                                        }}
                                                                >
                                                                        Retry photo
                                                                </button>
                                                        </div>
                                                )}

                                                {profilePhoto && photoPreview && failedPreview === photoPreview && (
                                                        <p role="alert" className="text-xs text-amber-700 mt-2">
                                                                Could not preview this image. Select another photo.
                                                        </p>
                                                )}
					</div>
				</div>
			</div>

			<h3 className="font-semibold text-lg mb-4">Identity Verification</h3>
			<div className="space-y-4">
				<div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6">
					<div className="flex flex-wrap items-center justify-between gap-4">
						<div className="flex items-center gap-4">
							<div className="w-10 h-10 bg-purple-50 rounded-2xl flex items-center justify-center">
								<User className="w-5 h-5 text-[#6A0DAD]" />
							</div>
							<div>
								<h4 className="font-semibold">Government ID</h4>
                                                                { governmentId ? (
                                                                    <p className="text-xs text-[#6A0DAD] mt-1 break-all">Selected — save to upload</p>
                                                                ) : hasGovernmentId ? (
                                                                    <p className="text-xs text-green-700 mt-1">Document saved — not identity approval</p>
                                                                ) : null }

								<p className="text-sm text-gray-600">
									PDF, JPG or PNG up to 5MB
								</p>
							</div>
						</div>
						<label className="px-4 py-2.5 border border-purple-200 text-[#6A0DAD] rounded-xl text-sm font-medium hover:bg-purple-50 cursor-pointer">
							{governmentId || hasGovernmentId ? "Replace ID" : "Upload ID"}
							<input
								type="file"
								accept=".pdf,.jpg,.jpeg,.png"
								disabled={!isLoaded} onChange={(event) => selectFile(event, setGovernmentId, true)}
								className="hidden"
							/>
						</label>
					</div>
				</div>

				<div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6">
					<div className="flex flex-wrap items-center justify-between gap-4">
						<div className="flex items-center gap-4">
							<div className="w-10 h-10 bg-purple-50 rounded-2xl flex items-center justify-center">
								<MapPin className="w-5 h-5 text-[#6A0DAD]" />
							</div>
							<div>
								<h4 className="font-semibold">Address Verification</h4>
                                                                { addressDocument ? (
                                                                    <p className="text-xs text-[#6A0DAD] mt-1 break-all">Selected — save to upload</p>
                                                                ) : hasAddressDocument ? (
                                                                    <p className="text-xs text-green-700 mt-1">Document saved — not identity approval</p>
                                                                ) : null }

								<p className="text-sm text-gray-600">
									PDF, JPG or PNG up to 5MB
								</p>
							</div>
						</div>
						<label className="px-4 py-2.5 border border-purple-200 text-[#6A0DAD] rounded-xl text-sm font-medium hover:bg-purple-50 cursor-pointer">
							{addressDocument || hasAddressDocument ? "Replace Document" : "Upload Document"}
							<input
								type="file"
								accept=".pdf,.jpg,.jpeg,.png"
								disabled={!isLoaded} onChange={(event) => selectFile(event, setAddressDocument, true)}
								className="hidden"
							/>
						</label>
					</div>
				</div>

				<div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6">
					<div className="flex items-center gap-4">
						<div className="w-10 h-10 bg-purple-50 rounded-2xl flex items-center justify-center">
							<Phone className="w-5 h-5 text-[#6A0DAD]" />
						</div>
						<div className="flex-1 min-w-0">
							<label htmlFor="freelancer-verification-phone" className="font-semibold">
								Phone Number
							</label>
							<input
								id="freelancer-verification-phone"
								type="tel"
								value={phone}
								onChange={(event) => setPhone(event.target.value)}
								placeholder="+12025550123"
								className="mt-3 w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6A0DAD]"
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
