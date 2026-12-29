import { ClientAvatarEditor, ClientLanguageEditor } from "./ClientProfileEditors";
import {
    ClientCover,
    ClientProfileStrength,
    ClientProfessionalLinks,
    ClientProfilePreview,
    useClientWorkspace,
} from "./ClientProfileWorkspace";
import "./client-profile-workspace.css";
import { ContentSkeleton } from "../../components/loading/Loading";
import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Briefcase, Star, User as UserIcon } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
	getApiErrorMessage,
	getRetryAfterSeconds,
	hasRetryAfter,
} from "../../utils/apiError";
import {
	getClientLanguages,
	getClientProfileInfo,
	updateClientProfileInfo,
	type ClientLanguagePreference,
	type ClientProfileInfo,
	getClientVerification,
} from "../../services/client-profile.service";
import {
	getClientJobSummary,
	getRecentClientJobs,
	jobBudget,
	jobDate,
	jobStatusLabel,
	type ClientJobSummary,
} from "../../services/client-jobs.service";
import { useClientProfilePhoto } from "../../hooks/useClientProfilePhoto";
import { useAuthStore, type User } from "../../store/useAuthStore";
import type { TabContent } from "../../types";
import BannerSection from "../personalInfoSettings/BannerSection";
import TipsSidebar from "../personalInfoSettings/TipsSidebar";
import ClientProfileEditModal from "./ClientProfileEditModal";
import ClientJobHistory from "./ClientJobHistory";

type ClientTab = "Profile" | "Job History" | "Reviews";

const TAB_DATA: Record<ClientTab, TabContent> = {
	Profile: {
		title: "Tips for your profile",
		tips: [
			{ id: 1, text: "Tell freelancers about yourself or your company" },
			{ id: 2, text: "Keep your language preferences up to date" },
			{ id: 3, text: "Describe your projects clearly when posting a job" },
		],
	},
	"Job History": {
		title: "Tips for hiring",
		tips: [{ id: 1, text: "Clear project details help attract the right talent" }],
	},
	Reviews: {
		title: "Reviews",
		tips: [{ id: 1, text: "Good communication helps build successful collaborations" }],
	},
};

const ClientTabNav: React.FC<{
	activeTab: ClientTab;
	setActiveTab: (tab: ClientTab) => void;
}> = ({ activeTab, setActiveTab }) => {
	const tabs: { name: ClientTab; icon: React.ReactNode }[] = [
		{ name: "Profile", icon: <UserIcon size={18} /> },
		{ name: "Job History", icon: <Briefcase size={18} /> },
		{ name: "Reviews", icon: <Star size={18} /> },
	];
	return (
		<nav className='flex flex-wrap items-center gap-2 sm:gap-4 md:gap-6 p-2 sm:p-3 bg-white border border-gray-100 rounded-xl shadow-sm mb-6'>
			{tabs.map((tab) => (
				<button
					key={tab.name}
					type='button'
					onClick={() => setActiveTab(tab.name)}
					className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg transition-all text-xs sm:text-sm font-medium whitespace-nowrap ${
						activeTab === tab.name ? "bg-purple text-white" : "text-gray-500 hover:bg-gray-50"
					}`}
				>
					{tab.icon}
					{tab.name}
				</button>
			))}
		</nav>
	);
};

const ClientBasicInfo: React.FC<{
	user: User | null;
	languages: ClientLanguagePreference[];
	languageLoading: boolean;
	languageError: boolean;
	profile: ClientProfileInfo | undefined;
	profileLoading: boolean;
	profileError: boolean;
	jobSummary: ClientJobSummary | undefined;
	jobSummaryLoading: boolean;
	jobSummaryError: boolean;
	verificationStatus: string | undefined;
	verificationLoading: boolean;
	verificationError: boolean;
}> = ({ user, languages, languageLoading, languageError, profile, profileLoading, profileError, jobSummary, jobSummaryLoading, jobSummaryError, verificationStatus, verificationLoading, verificationError }) => {
	const joined = user?.createdAt ? new Date(user.createdAt) : null;
	const memberSince = joined && !Number.isNaN(joined.getTime())
		? new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric", timeZone: "UTC" }).format(joined)
		: "Not available yet";
	const status = verificationStatus?.trim();
	const items = [
		{ label: "Location", value: user?.country || "Not provided" },
		{ label: "Language", value: languageLoading ? "Loading saved languages..." : languageError ? "Could not load saved languages" : languages.length ? languages.map((language) => `${language.language} (${language.proficiency_level})`).join(", ") : "No saved language preferences" },
		{ label: "Account type", value: profileLoading ? "Loading..." : profileError ? "Could not load profile" : profile?.clientType === "Individual_Client" ? "Individual" : profile?.clientType === "Company_Client" ? "Company" : "Not available yet" },
		{ label: "Member since", value: memberSince },
		{ label: "Jobs posted", value: jobSummaryLoading ? "Loading..." : jobSummaryError ? "Could not load" : jobSummary ? String(jobSummary.total_posted) : "Not available yet" },
		{ label: "Jobs completed", value: jobSummaryLoading ? "Loading..." : jobSummaryError ? "Could not load" : jobSummary ? String(jobSummary.total_completed) : "Not available yet" },
		{ label: "Client rating", value: "Not available yet" },
		{ label: "Verification status", value: verificationLoading ? "Loading..." : verificationError ? "Could not load status" : status ? status.replace(/[_-]+/g, " ").replace(/^\w/, (first) => first.toUpperCase()) : "Not available yet" },
	];
	return (
		<div className='w-full lg:w-full pr-0 border-none lg:border-r lg:border-gray-200 mb-6 lg:mb-0 flex-1 bg-white border border-gray-100 rounded-2xl p-4 sm:p-3 relative shadow-sm'>
			{items.map((item) => (
				<div className='mb-4' key={item.label}>
					<p className='text-xs text-gray-500'>{item.label}</p>
					<p className='text-sm text-gray-900 font-medium'>{item.value}</p>
				</div>
			))}
		</div>
	);
};

interface ClientAboutSectionProps {
	user: User | null;
	phoneNumber: string;
	languages: ClientLanguagePreference[];
	isLoading: boolean;
	languageError: boolean;
	profile: ClientProfileInfo | undefined;
	profileLoading: boolean;
	profileError: boolean;
}

const ClientAboutSection: React.FC<ClientAboutSectionProps> = ({
	user,
	phoneNumber,
	languages,
	isLoading,
	languageError,
	profile,
	profileLoading,
	profileError,
}) => (
	<div className='flex-1 bg-white border border-gray-100 rounded-2xl p-4 sm:p-3 relative shadow-sm'>
		<section className='mb-8 sm:mb-10'>
			<h2 className='text-xs sm:text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 sm:mb-6'>
				About
			</h2>
			<div className='space-y-3 sm:space-y-4 text-gray-500 text-xs sm:text-sm leading-relaxed max-w-2xl'>
				{profile?.clientType !== "Company_Client" && <p>Professional title: {profileLoading ? "Loading..." : profileError ? "Could not load profile" : profile?.clientType === "Individual_Client" ? profile.info.title || "Not provided" : "Not provided"}</p>}
				<p>{profile?.clientType === "Company_Client" ? "Company description" : "Biography"}: {profileLoading ? "Loading..." : profileError ? "Could not load profile" : (profile?.clientType === "Individual_Client" ? profile.info.about_you : profile?.info.company_description) || "Not provided"}</p>
				<p>{profile?.clientType === "Company_Client" ? "Company website" : "Website"}: {profileLoading ? "Loading..." : profileError ? "Could not load profile" : (profile?.clientType === "Individual_Client" ? profile.info.website : profile?.info.company_website) || "Not provided"}</p>
				{profile?.clientType === "Company_Client" && (
					<>
						<p>Company name: {profile.info.company_name || "Not provided"}</p>
						<p>Company size: {profile.info.company_size}</p>
						<p>Industry: {profile.info.company_industry || "Not provided"}</p>
					</>
				)}




			</div>
		</section>

		</div>
);

interface UnavailableSectionProps {
	title: string;
	message: string;
}

const UnavailableSection: React.FC<UnavailableSectionProps> = ({
	title,
	message,
}) => (
	<div className='flex-1 bg-white border border-gray-100 rounded-2xl p-4 sm:p-3 relative shadow-sm'>
		<div className='flex items-center justify-between mb-2'>
			<h3 className='text-base font-semibold text-gray-800'>{title}</h3>
		</div>
		<p className='text-sm text-gray-500'>{message}</p>
	</div>
);

const isRetryableJobFailure = (error: unknown): boolean => {
	if (!error || typeof error !== "object") return Boolean(error);
	const status = (error as { status?: number }).status;
	return status !== 401 && status !== 403;
};

const ClientPersonalInformation: React.FC = () => {
	const user = useAuthStore((state) => state.user);
	const clientUserId = user?.userType === "Client" ? user.id : undefined;
	const queryClient = useQueryClient();
	const profileQuery = useQuery({
		queryKey: ["client-profile-info", clientUserId],
		queryFn: getClientProfileInfo,
		enabled: Boolean(clientUserId),
		staleTime: 60_000,
		retry: false,
		retryOnMount: false,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
	});
	const verification = useQuery({
		queryKey: ["client-verification", clientUserId],
		queryFn: getClientVerification,
		enabled: Boolean(clientUserId),
		staleTime: 60_000,
		retry: false,
		retryOnMount: false,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
	});
	const photo = useClientProfilePhoto(clientUserId);
	const languageQuery = useQuery({
		queryKey: ["client-languages", clientUserId],
		queryFn: getClientLanguages,
		enabled: Boolean(clientUserId),
		staleTime: 60_000,
		retry: false,
		retryOnMount: false,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
	});
	const jobSummaryQuery = useQuery({
		queryKey: ["client-job-summary", clientUserId],
		queryFn: getClientJobSummary,
		enabled: Boolean(clientUserId),
		staleTime: 60_000,
		retry: false,
		retryOnMount: false,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
	});
	const recentJobsQuery = useQuery({
		queryKey: ["client-recent-jobs", clientUserId],
		queryFn: getRecentClientJobs,
		enabled: Boolean(clientUserId),
		staleTime: 60_000,
		retry: false,
		retryOnMount: false,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
	});
	const location = useLocation();
	const navigate = useNavigate();
	const navigationState = location.state as { activeTab?: unknown; jobNotice?: unknown } | null;
	const [activeTab, setActiveTab] = useState<ClientTab>(navigationState?.activeTab === "Job History" ? "Job History" : "Profile");
	const [jobNotice, setJobNotice] = useState<string | null>(
		navigationState?.jobNotice === "Draft saved." || navigationState?.jobNotice === "Job posted successfully."
			? navigationState.jobNotice : null,
	);
	useEffect(() => {
		if (navigationState?.activeTab === "Job History") {
			navigate(location.pathname, { replace: true, state: null });
		}
	}, [location.pathname, navigate, navigationState]);
	const [isEditing, setIsEditing] = useState(false);
	const saveInFlight = useRef(false);
	const saveProfile = useMutation({
		mutationFn: updateClientProfileInfo,
		retry: false,
		onSuccess: (updatedProfile) => {
			queryClient.setQueryData(["client-profile-info", clientUserId], updatedProfile);
			setIsEditing(false);
		},
		onSettled: () => { saveInFlight.current = false; },
	});
	const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
	const [retryAfterRemaining, setRetryAfterRemaining] = useState(0);
	const languages: ClientLanguagePreference[] =
		languageQuery.data?.languages ?? [];
	const verificationInfo = verification.data;
	const registeredPhone = verificationInfo?.phone ?? "";
	const isIdentityVerified =
		verificationInfo?.identity_verification_status
			.trim()
			.toLowerCase() === "verified";
	const isLoading =
		profileQuery.isPending ||
		languageQuery.isPending ||
		verification.isPending ||
		photo.isPending;
	const languageError = languageQuery.error
		? getApiErrorMessage(
				languageQuery.error,
				"Could not load your saved languages.",
			)
		: "";
	const verificationError = verification.error
		? getApiErrorMessage(
				verification.error,
				"Could not load your personal information.",
			)
		: "";
	const photoError = photo.error
		? getApiErrorMessage(
				photo.error,
				"Could not load your saved profile photo.",
			)
		: "";
	const profileError = profileQuery.error
		? getApiErrorMessage(profileQuery.error, "Could not load your profile details.")
		: "";
	const jobSummaryError = jobSummaryQuery.error
		? getApiErrorMessage(jobSummaryQuery.error, "Could not load your job statistics.")
		: "";
	const recentJobsError = recentJobsQuery.error
		? getApiErrorMessage(recentJobsQuery.error, "Could not load your recent jobs.")
		: "";
	const error = Array.from(
		new Set([profileError, languageError, verificationError, photoError, jobSummaryError, recentJobsError].filter(Boolean)),
	).join(" ");
	const retryAfterSeconds = Math.max(
		getRetryAfterSeconds(languageQuery.error),
		getRetryAfterSeconds(verification.error),
		getRetryAfterSeconds(photo.error),
		getRetryAfterSeconds(profileQuery.error),
		getRetryAfterSeconds(saveProfile.error),
		getRetryAfterSeconds(jobSummaryQuery.error),
		getRetryAfterSeconds(recentJobsQuery.error),
	);
	const rateLimitErrors = [
		languageQuery.error,
		verification.error,
		photo.error,
		profileQuery.error,
		saveProfile.error,
		jobSummaryQuery.error,
		recentJobsQuery.error,
	].filter((requestError) => {
		if (!requestError || typeof requestError !== "object") return false;
		return (requestError as { status?: number }).status === 429;
	});
	const retryUnavailable = rateLimitErrors.some(
		(requestError) => !hasRetryAfter(requestError),
	);
	const retryBlocked = retryAfterRemaining > 0 || retryUnavailable;

	useEffect(() => {
		const photoBlob = photo.data;
		if (!photoBlob) {
			setProfilePhoto(null);
			return;
		}
		const objectUrl = URL.createObjectURL(photoBlob);
		setProfilePhoto(objectUrl);
		return () => {
			URL.revokeObjectURL(objectUrl);
		};
	}, [photo.data]);

	useEffect(() => {
		if (retryAfterSeconds <= 0) {
			setRetryAfterRemaining(0);
			return;
		}
		setRetryAfterRemaining(retryAfterSeconds);
		const timer = window.setInterval(() => {
			setRetryAfterRemaining((remaining) => Math.max(0, remaining - 1));
		}, 1000);
		return () => window.clearInterval(timer);
	}, [
		languageQuery.errorUpdatedAt,
		photo.errorUpdatedAt,
		profileQuery.errorUpdatedAt,
		jobSummaryQuery.errorUpdatedAt,
		recentJobsQuery.errorUpdatedAt,
		saveProfile.submittedAt,
		retryAfterSeconds,
		verification.errorUpdatedAt,
	]);

	const workspace = useClientWorkspace(clientUserId || undefined);

    const retryRequests = () => {
		if (retryBlocked) return;
		if (languageQuery.isError) void languageQuery.refetch();
		if (profileQuery.isError) void profileQuery.refetch();
		if (verification.isError) void verification.refetch();
		if (photo.isError) void photo.refetch();
		if (jobSummaryQuery.isError && isRetryableJobFailure(jobSummaryQuery.error)) void jobSummaryQuery.refetch();
		if (recentJobsQuery.isError && isRetryableJobFailure(recentJobsQuery.error)) void recentJobsQuery.refetch();
	};

	const fullName = [user?.firstName, user?.lastName]
		.filter(Boolean)
		.join(" ");
	const phoneNumber =
		[user?.countryCode, user?.phoneNumber].filter(Boolean).join(" ") ||
		registeredPhone;
	return (
		<div className='cp-workspace'>
        <div className='cp-toolbar'>
            <Link to='/clients' className='cp-back'>
                <span aria-hidden='true'>←</span> Back to dashboard
            </Link>
            <ClientProfilePreview
        name={fullName}
        photo={profilePhoto}
        title={profileQuery.data?.clientType === "Individual_Client"
            ? profileQuery.data.info.title
            : profileQuery.data?.info.company_name}
        description={profileQuery.data?.clientType === "Individual_Client"
            ? profileQuery.data.info.about_you
            : profileQuery.data?.info.company_description}
        country={user?.country}
        verified={Boolean(isIdentityVerified)}
    />
        </div>
			{jobNotice && <div role='status' className='cp-notice'>{jobNotice} <button type='button' className='ml-2 underline' onClick={() => setJobNotice(null)}>Dismiss</button></div>}

        <section className='cp-hero'>

<ClientCover
    userId={clientUserId || undefined}
    workspace={workspace.data}
/>
<div className='cp-identity'>
                <div className='cp-avatar'>
                    <ClientAvatarEditor
                        userId={clientUserId || undefined}
                    />

                    {profilePhoto ? (
                        <img src={profilePhoto} alt={fullName || "Client profile"} />
                    ) : (
                        <span>{[user?.firstName?.[0], user?.lastName?.[0]].filter(Boolean).join("").toUpperCase() || "C"}</span>
                    )}
                </div>
                <div className='cp-identity-copy'>
                    <div className='cp-name-row'>
                        <h1>{fullName || "Name not provided"}</h1>
                        {isIdentityVerified && <span className='cp-verified'>Verified identity</span>}
                    </div>
                    <p>
                        {profileQuery.data?.clientType === "Individual_Client"
                            ? profileQuery.data.info.title || "Individual client"
                            : profileQuery.data?.clientType === "Company_Client"
                                ? profileQuery.data.info.company_name
                                : "Client"}
                    </p>
                    <div className='cp-identity-meta'>
                        <span>{profileQuery.data?.clientType === "Company_Client" ? "Company account" : profileQuery.data?.clientType === "Individual_Client" ? "Individual account" : "Client account"}</span>
                        {profileQuery.data?.clientType === "Company_Client" && <span>{profileQuery.data.info.company_industry}</span>}
                    </div>
                </div>
                <button type='button' className='cp-button cp-secondary'
                    disabled={!profileQuery.data}
                    onClick={() => setIsEditing(true)}>
                    Edit profile
                </button>
            </div>
            <div className='cp-actions'>
                <Link to='/clients/post-a-job' className='cp-button cp-primary'>
                    <span aria-hidden='true'>+</span> Post a job
                </Link>
                <Link to='/clients' className='cp-button cp-secondary'>
                    Find talent <ArrowRight className='w-4 h-4' />
                </Link>
                <Link to='/clients/settings' className='cp-settings-link'>
                    Account settings
                </Link>
            </div>
        </section>

			<div className='cp-layout'>
				<div className='cp-sidebar'>
        <ClientLanguageEditor
        userId={clientUserId || undefined}
        languages={languages}
        disabled={languageQuery.isPending || languageQuery.isError}
    />
    <ClientProfileStrength
            workspace={workspace.data}
            loading={workspace.isPending}
            error={workspace.isError}
            onImprove={(key) => {
                if (key === "photo" || key === "language") {
                    document.getElementById(
                        key === "photo"
                            ? "cp-edit-avatar"
                            : "cp-edit-languages"
                    )?.click();
                    return;
                }

                if (key === "cover") {
                    document.querySelector<HTMLButtonElement>(
                        ".cp-cover-controls button"
                    )?.click();
                } else if (key === "website" || key === "linkedin") {
                    setActiveTab("Profile");
                    window.setTimeout(() => {
                        document.getElementById(
                            "cp-professional-links"
                        )?.scrollIntoView({behavior: "smooth", block: "center"});
                    }, 150);
                } else if (key === "identity" || key === "description") {
                    setIsEditing(true);
                } else {
                    navigate("/clients/settings");
                }
            }}
        />
					<ClientBasicInfo
						user={user}
						languages={languages}
						languageLoading={languageQuery.isPending}
						languageError={Boolean(languageError)}
						profile={profileQuery.data}
						profileLoading={profileQuery.isPending}
						profileError={profileQuery.isError}
						jobSummary={jobSummaryQuery.data}
						jobSummaryLoading={jobSummaryQuery.isPending}
						jobSummaryError={jobSummaryQuery.isError}
						verificationStatus={verificationInfo?.identity_verification_status}
						verificationLoading={verification.isPending}
						verificationError={verification.isError}
					/>
				</div>
				<div className='cp-main'>
					{isLoading && (
						<ContentSkeleton variant="list" label="Loading your profile..."/>
					)}
					{error && (
						<div
							role='alert'
							className='rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700'
						>
							{error}
							{(profileError || languageError || verificationError || photoError ||
								(jobSummaryError && isRetryableJobFailure(jobSummaryQuery.error)) ||
								(recentJobsError && isRetryableJobFailure(recentJobsQuery.error))) && (
								<button
									type='button'
									onClick={retryRequests}
									disabled={retryBlocked}
									className='ml-2 underline'
								>
									{retryAfterRemaining > 0
										? `Retry in ${retryAfterRemaining}s`
										: retryUnavailable
											? "Retry unavailable"
											: "Retry"}
								</button>
							)}
						</div>
					)}

        <div className='cp-section-heading'>
            <div>

                <h2>Professional profile</h2>

            </div>
        </div>
<ClientTabNav activeTab={activeTab} setActiveTab={setActiveTab} />

					<div className='flex flex-col'>
						<div className='flex-1'>
							{activeTab === "Profile" && (
								<>
									<div className='cp-overview'>
        <div className="cp-about-toolbar">
            <button
                type="button"
                className="cp-text-button"
                disabled={!profileQuery.data}
                onClick={() => setIsEditing(true)}
            >
                Edit information
            </button>
        </div>

										<ClientAboutSection
											user={user}
											phoneNumber={phoneNumber}
											languages={languages}
											isLoading={languageQuery.isPending}
											languageError={Boolean(languageError)}
											profile={profileQuery.data}
											profileLoading={profileQuery.isPending}
											profileError={profileQuery.isError}
										/>
									</div>

									<ClientProfessionalLinks
        userId={clientUserId || undefined}
        workspace={workspace.data}
    />
    <div className='mt-6'>
										<div className='flex-1 bg-white border border-gray-100 rounded-2xl p-4 sm:p-3 relative shadow-sm'>
											<div className='flex items-center justify-between mb-4'>
												<h3 className='text-base font-semibold text-gray-800'>
													Recent Jobs
												</h3><button type='button' className='cp-text-button' onClick={() => setActiveTab("Job History")}>View all jobs</button>
											</div>
											<div className='cp-recent-grid'>
												{recentJobsQuery.isPending ? (
													<ContentSkeleton variant="list" label="Loading recent jobs..."/>
												) : recentJobsQuery.isError ? (
													<p className='text-sm text-gray-500'>Could not load recent jobs.</p>
												) : recentJobsQuery.data.length === 0 ? (
													<div className='cp-recent-card'>
														<p className='text-sm text-gray-500'>You haven't posted any jobs yet.</p>
														<Link to='/clients/post-a-job' className='mt-2 text-sm text-purple underline'>Post a Job</Link>
													</div>
												) : recentJobsQuery.data.map((job) => (
													<article key={job.id} className='cp-recent-card'>
														<h4 className='text-sm font-semibold text-gray-800 break-words'>{job.title}</h4>
														<span className='cp-status' data-status={job.status}>{jobStatusLabel(job.status)}</span>
														<p className='cp-budget'>{jobBudget(job)}</p>
														<p className='mt-2 text-xs text-gray-500'>Posted {jobDate(job.created_at)}</p>
													</article>
												))}
											</div>
										</div>
									</div>
								</>
							)}
							{activeTab === "Job History" && (
								<div className='cp-tab-content'>

									{retryBlocked ? (
										<p role='status' className='flex-1 text-sm text-gray-500'>
											{retryAfterRemaining > 0 ? `Please wait ${retryAfterRemaining}s before loading job history.` : "Please wait before loading job history."}
										</p>
									) : clientUserId && <ClientJobHistory userId={clientUserId} />}
								</div>
							)}
							{activeTab === "Reviews" && (
								<div className='cp-tab-content'>

									<div className='flex-1 max-w-3xl bg-white font-sans border border-gray-100 rounded-2xl p-4 shadow-sm'>
										<p className='text-sm text-gray-500'>
											Client reviews are not available yet.
										</p>
									</div>
								</div>
							)}
						</div>
					</div>
				</div>
				{isEditing && profileQuery.data && (
					<ClientProfileEditModal
						profile={profileQuery.data}
						onClose={() => setIsEditing(false)}
						onSave={(updatedProfile) => {
							if (saveInFlight.current || retryBlocked) return;
							saveInFlight.current = true;
							saveProfile.mutate(updatedProfile, {
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: ["client-profile-workspace", clientUserId],
            });
        },
    });
						}}
						isSaving={saveProfile.isPending}
						saveBlocked={retryBlocked}
						error={
							saveProfile.error
								? getApiErrorMessage(saveProfile.error, "Could not save your profile.")
								: retryBlocked
									? retryAfterRemaining > 0
										? `Too many attempts. Please try again in ${retryAfterRemaining} seconds.`
										: "Too many attempts. Please wait before trying again."
									: ""
						}
					/>
				)}
			</div>
		</div>
	);
};

export default ClientPersonalInformation;
