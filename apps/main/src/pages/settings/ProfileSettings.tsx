import React, { useEffect, useRef, useState } from "react";
import {
	TextField,
	Select,
	MenuItem,
	FormControl,
	InputLabel,
	SelectChangeEvent,
} from "@mui/material";
import { CameraAlt } from "@mui/icons-material";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import userPlaceholder from "../../assets/applicants/user.png";
import { updateCurrentUser, toAuthUser } from "../../services/auth.service";
import { getClientProfileInfo, updateClientProfileInfo, type ClientProfileInfo } from "../../services/client-profile.service";
import { uploadClientSettingsPhoto } from "../../services/client-settings.service";
import { useAuthStore } from "../../store/useAuthStore";
import { getApiErrorMessage } from "../../utils/apiError";
import { useClientProfilePhoto } from "../../hooks/useClientProfilePhoto";
import { useFreelancerPhoto } from "../../hooks/useFreelancerPhoto";
import { saveFreelancerVerification } from "../../services/freelancer-onboarding.service";
import { useNavigate } from "react-router-dom";
import { countries } from "../../utils/countries";

interface ProfileData {
	firstName: string;
	lastName: string;
	email: string;
	phone: string;
	location: string;
	availability: string;
	website: string;
	bio: string;
	profilePicture: string;
}

const ProfileSettings: React.FC = () => {
	const user = useAuthStore((state) => state.user);
	const isClient = user?.userType === "Client";
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const photo = useClientProfilePhoto(isClient ? user?.id : undefined);
	const freelancerPhoto = useFreelancerPhoto(!isClient ? user?.id : undefined);
	const clientProfile = useQuery({
		queryKey: ["client-profile-info", user?.id],
		queryFn: getClientProfileInfo,
		enabled: isClient,
		staleTime: 60_000,
		retry: false,
	});
	const photoQueryKey = ["client-profile-photo", user?.id] as const;
	const [clientPhoto, setClientPhoto] = useState<string | null>(null);
	const updateUser = useAuthStore((state) => state.updateUser);
	const [profileData, setProfileData] = useState<ProfileData>({
		firstName: "",
		lastName: "",
		email: "",
		phone: "",
		location: "",
		availability: "",
		website: "",
		bio: "",
		profilePicture: userPlaceholder,
	});

	const [isEditing, setIsEditing] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
	const saving = useRef(false);
	const uploadingPhoto = useRef(false);
	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");
	const [photoError, setPhotoError] = useState("");
	const [photoSuccess, setPhotoSuccess] = useState("");
	const initialProfileData = useRef(profileData);
	useEffect(() => {
		if (!photo.data) { setClientPhoto(null); return; }
		const url = URL.createObjectURL(photo.data);
		setClientPhoto(url);
		return () => URL.revokeObjectURL(url);
	}, [photo.data]);

	useEffect(() => {
		if (!user) return;
		const accountProfile = {
			firstName: user.firstName,
			lastName: user.lastName,
			email: user.email,
			phone: [user.countryCode, user.phoneNumber].filter(Boolean).join(" "),
			location: user.country || "",
			availability: "",
			website: "",
			bio: "",
			profilePicture: user.avatar || userPlaceholder,
		};
		initialProfileData.current = accountProfile;
		setProfileData(accountProfile);
	}, [user]);

	useEffect(() => {
		if (!isClient || !clientProfile.data || isEditing) return;
		const website = clientProfile.data.clientType === "Individual_Client"
			? clientProfile.data.info.website || ""
			: clientProfile.data.info.company_website || "";
		const bio = clientProfile.data.clientType === "Individual_Client"
			? clientProfile.data.info.about_you
			: clientProfile.data.info.company_description;
		initialProfileData.current = {
			...initialProfileData.current,
			website,
			bio,
		};
		setProfileData((current) => ({ ...current, website, bio }));
	}, [clientProfile.data, isClient, isEditing]);

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setProfileData((prev) => ({
			...prev,
			[name]: value,
		}));
	};

	const handleSelectChange = (e: SelectChangeEvent<string>) => {
		const { name, value } = e.target;
		setProfileData((prev) => ({
			...prev,
			[name as string]: value,
		}));
	};

	const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
		const input = e.currentTarget;
		const file = e.target.files?.[0];
		if (!file) return;
		setPhotoError("");
		setPhotoSuccess("");
		if (isClient) {
			const extension = file.name.split(".").pop()?.toLowerCase();
			if (!["jpg", "jpeg", "png", "gif"].includes(extension || "")) {
				setPhotoError("Choose a JPG, JPEG, PNG or GIF image.");
				input.value = "";
				return;
			}
			if (file.size > 5 * 1024 * 1024) {
				setPhotoError("The profile photo must not exceed 5MB.");
				input.value = "";
				return;
			}
			if (uploadingPhoto.current) return;
			uploadingPhoto.current = true;
			setIsUploadingPhoto(true);
			void uploadClientSettingsPhoto(file)
				.then(() => {
					void queryClient.invalidateQueries({ queryKey: photoQueryKey });
					setPhotoSuccess("Profile photo updated.");
				})
				.catch((failure: unknown) => {
					setPhotoError(getApiErrorMessage(failure, "Unable to upload your profile photo."));
				})
				.finally(() => {
					uploadingPhoto.current = false;
					setIsUploadingPhoto(false);
					input.value = "";
				});
			return;
		}
		const extension = file.name.split(".").pop()?.toLowerCase();
		if (!["jpg", "jpeg", "png", "gif"].includes(extension || "") || file.size > 5 * 1024 * 1024) {
			setPhotoError("Choose a JPG, JPEG, PNG or GIF image no larger than 5MB.");
			input.value = "";
			return;
		}
		if (uploadingPhoto.current) return;
		uploadingPhoto.current = true;
		setIsUploadingPhoto(true);
		const form = new FormData();
		form.append("profile_photo", file);
		void saveFreelancerVerification(form)
			.then(async () => {
				await queryClient.invalidateQueries({ queryKey: ["freelancer-profile-photo", user?.id] });
				if (useAuthStore.getState().user?.id === user?.id) setPhotoSuccess("Profile photo updated.");
			})
			.catch((failure: unknown) => {
				if (useAuthStore.getState().user?.id === user?.id) setPhotoError(getApiErrorMessage(failure, "Unable to upload your profile photo."));
			})
			.finally(() => {
				uploadingPhoto.current = false;
				setIsUploadingPhoto(false);
				input.value = "";
			});
	};

	const handleSave = async () => {
		if (saving.current) return;
		if (!profileData.firstName.trim() || !profileData.lastName.trim()) {
			setError("First and last name are required.");
			return;
		}
		saving.current = true;
		setIsSaving(true);
		setError("");
		setSuccess("");
		let accountSaved = false;
		const nonAccountFields: (keyof ProfileData)[] = [

			"availability",
			"website",
			"bio",
			"profilePicture",
		];
		const unsupportedChanges = (isClient
			? ["availability" as const]
			: nonAccountFields).some(
			(field) => profileData[field] !== initialProfileData.current[field],
		);
		const professionalChanges = isClient && (
			profileData.website !== initialProfileData.current.website ||
			profileData.bio !== initialProfileData.current.bio
		);
		if (professionalChanges && !clientProfile.data) {
			setError(clientProfile.isError
				? getApiErrorMessage(clientProfile.error, "Could not load your professional profile.")
				: "Your professional profile is still loading. Please try again.");
			saving.current = false;
			setIsSaving(false);
			return;
		}

		try {
			const phone = profileData.phone.trim();
			const code = user?.countryCode || "";
			let localPhone = phone;
			if (code && phone.startsWith(code)) localPhone = phone.slice(code.length);
			localPhone = localPhone.replace(/[\s()-]/g, "");
			if (localPhone && !/^[0-9]{7,15}$/.test(localPhone)) {
				setError("Enter a valid phone number using your existing country code.");
				return;
			}
			const updatedUser = await updateCurrentUser({
				first_name: profileData.firstName.trim(),
				last_name: profileData.lastName.trim(),
				phone_number: localPhone,
				country: profileData.location.trim(),
			});
			if (useAuthStore.getState().user?.id !== user?.id) return;
			const mappedUser = toAuthUser(updatedUser);
			updateUser(mappedUser);
			accountSaved = true;

			if (professionalChanges && clientProfile.data) {
				const profile: ClientProfileInfo = clientProfile.data.clientType === "Individual_Client"
					? {
						clientType: "Individual_Client",
						info: {
							...clientProfile.data.info,
							about_you: profileData.bio.trim(),
							website: profileData.website.trim() || null,
						},
					}
					: {
						clientType: "Company_Client",
						info: {
							...clientProfile.data.info,
							company_description: profileData.bio.trim(),
							company_website: profileData.website.trim() || null,
						},
					};
				const updatedProfile = await updateClientProfileInfo(profile);
				if (useAuthStore.getState().user?.id !== user?.id) return;
				queryClient.setQueryData(["client-profile-info", user?.id], updatedProfile);
			}

			initialProfileData.current = {
				...initialProfileData.current,
				firstName: mappedUser.firstName,
				lastName: mappedUser.lastName,
				location: mappedUser.country || "",
				...(isClient ? {
					phone: [mappedUser.countryCode, mappedUser.phoneNumber].filter(Boolean).join(" "),
					availability: profileData.availability,
					website: profileData.website.trim(),
					bio: profileData.bio.trim(),
				} : {}),
			};
			setProfileData((current) => ({
				...current,
				firstName: mappedUser.firstName,
				lastName: mappedUser.lastName,
				location: mappedUser.country || "",
				...(isClient ? {
					phone: [mappedUser.countryCode, mappedUser.phoneNumber].filter(Boolean).join(" "),
					website: profileData.website.trim(),
					bio: profileData.bio.trim(),
				} : {}),
			}));

			if (unsupportedChanges) {
				setError(
					"Personal information was saved. Other edited fields are not supported in this settings flow.",
				);
			} else {
				setIsEditing(false);
				setSuccess("Profile changes saved.");
			}
		} catch (saveError) {
			if (useAuthStore.getState().user?.id === user?.id) {
				const message = getApiErrorMessage(saveError, "Unable to save profile changes.");
				setError(accountSaved
					? `Personal information was saved, but professional information was not: ${message}`
					: message);
			}
		} finally {
			saving.current = false;
			setIsSaving(false);
		}
	};

	const handleCancel = () => {
		setProfileData(initialProfileData.current);
		setError("");
		setSuccess("");
		setIsEditing(false);
	};

	return (
		<div className="w-full ns-page ns-personal">
			{/* Header */}
			<div className="mb-6">
				<h2 className="text-2xl font-semibold text-gray-900 mb-1">{isClient ? "Profile" : "Personal information"}</h2>
				<p className="text-sm text-gray-500">
					Manage your personal information here
				</p>
			</div>
			{error && (
				<div role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
					{error}
				</div>
			)}
			{success && <p role="status" className="mb-6 text-sm text-green-700">{success}</p>}
			{isClient && clientProfile.isError && (
				<p role="alert" className="mb-6 text-sm text-red-700">
					Could not load professional information.{" "}
					<button type="button" className="underline" onClick={() => void clientProfile.refetch()}>Retry</button>
				</p>
			)}

			{/* Profile Picture Section */}
			<div className="mb-8">
				<h3 className="text-base font-medium text-gray-900 mb-4">
					Profile Picture
				</h3>
				<div className="flex max-md:flex-col flex-row items-center gap-6">
					<div className="relative">
						{(isClient ? !clientPhoto : !freelancerPhoto.photo) ? (
							<span role="img" aria-label="Profile photo unavailable" className="w-20 h-20 rounded-full border-2 border-gray-200 bg-gray-100 flex items-center justify-center text-gray-600">
								{`${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`.toUpperCase() || "?"}
							</span>
						) : <img src={isClient ? clientPhoto || "" : freelancerPhoto.photo || ""} alt="Profile" className="w-20 h-20 rounded-full object-cover border-2 border-gray-200" />}
						{user && (
							<label
								htmlFor="profile-photo-upload"
								className="absolute bottom-0 right-0 w-6 h-6 bg-black rounded-full flex items-center justify-center cursor-pointer hover:bg-gray-800 transition"
							>
								<CameraAlt className="text-white" style={{ fontSize: 14 }} />
								<input
									id="profile-photo-upload"
									type="file"
									accept="image/jpeg,image/png,image/gif,.jpg,.jpeg,.png,.gif"
									className="hidden"
									onChange={handlePhotoUpload}
									disabled={isUploadingPhoto || isSaving}
								/>
							</label>
						)}
					</div>
					<div className="flex-1">
						<p className="text-sm text-gray-500 mb-2">
							JPG, JPEG, PNG or GIF. Max 5MB.
						</p>
						{photoError && <p role="alert" className="text-sm text-red-700 mb-2">{photoError}</p>}
						{photoSuccess && <p role="status" className="text-sm text-green-700 mb-2">{photoSuccess}</p>}
						{isClient && photo.isError && (
							<p role="alert" className="text-sm text-red-700 mb-2">
								{getApiErrorMessage(photo.error, "Could not load your profile photo.")}{" "}
								<button type="button" className="underline" onClick={() => void photo.refetch()}>Retry</button>
							</p>
						)}
						{!isClient && freelancerPhoto.isError && <p role="alert" className="text-sm text-red-700 mb-2">{getApiErrorMessage(freelancerPhoto.error, "Could not load your profile photo.")}</p>}
						{user && (
							<label
								htmlFor="profile-photo-upload-btn"
								className={`inline-block px-4 py-2 text-sm border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition ${isUploadingPhoto ? "opacity-50 pointer-events-none" : ""}`}
							>
								{isUploadingPhoto ? "Uploading..." : "Upload New Photo"}
								<input
									id="profile-photo-upload-btn"
									type="file"
									accept="image/jpeg,image/png,image/gif,.jpg,.jpeg,.png,.gif"
									className="hidden"
									onChange={handlePhotoUpload}
									disabled={isUploadingPhoto || isSaving}
								/>
							</label>
						)}
					</div>
				</div>
			</div>

			{/* Personal Information */}
			<div className="mb-8">
				<h3 className="text-base font-medium text-gray-900 mb-4">
					Personal Information
				</h3>
				<div className="space-y-4">
					<div className="grid md:grid-cols-2 gap-4">
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-1">
								First Name
							</label>
							<TextField
								fullWidth
								name="firstName"
								value={profileData.firstName}
								onChange={handleInputChange}
								disabled={!isEditing || isSaving}
								placeholder={isClient ? "Alex" : "First name"}
								size="small"
								sx={{
									"& .MuiOutlinedInput-root": {
										borderRadius: "8px",
									},
								}}
							/>
						</div>
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-1">
								Last Name
							</label>
							<TextField
								fullWidth
								name="lastName"
								value={profileData.lastName}
								onChange={handleInputChange}
								disabled={!isEditing || isSaving}
								placeholder={isClient ? "Johnson" : "Last name"}
								size="small"
								sx={{
									"& .MuiOutlinedInput-root": {
										borderRadius: "8px",
									},
								}}
							/>
						</div>
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-700 mb-1">
							Email Address
						</label>
						<TextField
							fullWidth
							name="email"
							type="email"
							value={profileData.email}
							onChange={handleInputChange}
							disabled
							placeholder="alex.johnson@example.com"
							size="small"
							sx={{
								"& .MuiOutlinedInput-root": {
									borderRadius: "8px",
								},
							}}
						/>
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-700 mb-1">
							Phone Number
						</label>
						<TextField
							fullWidth
							name="phone"
							value={profileData.phone}
							onChange={handleInputChange}
							disabled={!isEditing || isSaving}
							placeholder="+1 (555) 123-4567"
							size="small"
							sx={{
								"& .MuiOutlinedInput-root": {
									borderRadius: "8px",
								},
							}}
						/>
					</div>
				</div>
			</div>

            {!isClient && (
                <section className="nova-settings-section">
                    <h3 className="text-base font-medium text-gray-900 mb-2">
                        Professional profile
                    </h3>
                    <p className="text-sm text-gray-500 mb-4">
                        Manage your professional biography, skills,
                        experience and portfolio from your freelancer profile.
                    </p>
                    <button
                        type="button"
                        className="nova-settings-secondary"
                        onClick={() => navigate("/profile")}
                    >
                        Edit professional profile
                    </button>
                </section>
            )}

            {/* Professional Information */}
			<div className="mb-8">
				<h3 className="text-base font-medium text-gray-900 mb-4">
					Professional Information
				</h3>
				{isClient && <p className="text-sm text-gray-500 mb-4">Edit your professional title or company-specific details from <button type="button" className="underline" onClick={() => navigate("/clients/profile")}>Personal Information</button>.</p>}
				<div className="space-y-4">
					<div className="grid max-md:gap-8 md:grid-cols-2 gap-4">
						<FormControl fullWidth size="small">
							<InputLabel>Location</InputLabel>
							<Select
								name="location"
								value={profileData.location}
								onChange={handleSelectChange}
								disabled={!isEditing || isSaving}
								label="Location"
								sx={{
									borderRadius: "8px",
								}}
							>
								{isClient ? [
									"San Francisco, CA", "New York, NY", "Los Angeles, CA", "Chicago, IL",
								].map((location) => <MenuItem key={location} value={location}>{location}</MenuItem>) :
									countries.map((country) => <MenuItem key={country.name} value={country.name}>{country.name}</MenuItem>)}
								{profileData.location &&
									!(isClient ? [
										"San Francisco, CA",
										"New York, NY",
										"Los Angeles, CA",
										"Chicago, IL",
									] : countries.map((country) => country.name)).includes(profileData.location) && (
										<MenuItem value={profileData.location}>
											{profileData.location}
										</MenuItem>
									)}
							</Select>
						</FormControl>

						{isClient && (<FormControl fullWidth size="small">
							<InputLabel>Availability Status</InputLabel>
							<Select
								name="availability"
								value={profileData.availability}
								onChange={handleSelectChange}
								disabled
								label="Availability Status"
								sx={{
									borderRadius: "8px",
								}}
							>
								<MenuItem value="Available for work">
									Available for work
								</MenuItem>
								<MenuItem value="Busy">Not available</MenuItem>
								<MenuItem value="Not available">Available soon</MenuItem>
							</Select>
						</FormControl>)}
					</div>

					{isClient && (<div>
						<label className="block text-sm font-medium text-gray-700 mb-1">
							Website
						</label>
						<TextField
							fullWidth
							name="website"
							value={profileData.website}
							onChange={handleInputChange}
							disabled={!isClient || !isEditing || isSaving || clientProfile.isPending || clientProfile.isError}
							placeholder="Could be your social handle/personal portfolio"
							size="small"
							sx={{
								"& .MuiOutlinedInput-root": {
									borderRadius: "8px",
								},
							}}
						/>
					</div>)}

					{isClient && (<div>
						<label className="block text-sm font-medium text-gray-700 mb-1">
							Bio
						</label>
						<TextField
							fullWidth
							name="bio"
							value={profileData.bio}
							onChange={handleInputChange}
							disabled={!isClient || !isEditing || isSaving || clientProfile.isPending || clientProfile.isError}
							placeholder="Full-stack developer specializing in React and Node.js"
							multiline
							rows={4}
							size="small"
							sx={{
								"& .MuiOutlinedInput-root": {
									borderRadius: "8px",
								},
							}}
						/>
					</div>)}
				</div>
			</div>

			{/* Action Buttons */}
			<div className="flex max-md:flex-col flex-row justify-between items-center max-md:gap-4 pt-6 border-t border-gray-200">
				<button type="button" onClick={() => navigate(isClient ? "/clients" : "/applicants")} className="shadow rounded-lg px-4 py-2 text-sm text-gray-700 hover:text-gray-900 transition">
					{isClient ? "Back to Spotlight Talents" : "Back to Find Jobs"}
				</button>
				<div className="flex items-center gap-3">
					{isEditing && (
						<button
							type="button"
							onClick={handleCancel}
							disabled={isSaving}
							className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
						>
							Cancel
						</button>
					)}
					<button
						onClick={isEditing ? () => void handleSave() : () => {
							setError("");
							setSuccess("");
							setIsEditing(true);
						}}
						disabled={isSaving}
						className="px-6 py-2 text-sm text-white rounded-lg transition"
						style={{ backgroundColor: "#F05658" }}
						onMouseEnter={(e) => {
							e.currentTarget.style.backgroundColor = "#d94446";
						}}
						onMouseLeave={(e) => {
							e.currentTarget.style.backgroundColor = "#F05658";
						}}
					>
						{isSaving ? "Saving..." : isEditing ? "Save Changes" : "Edit Information"}
					</button>
				</div>
			</div>
		</div>
	);
};

export default ProfileSettings;
