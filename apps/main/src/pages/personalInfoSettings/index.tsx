import { AllnovaSignatureArrow as ArrowRight } from "../../../../../shared/ui/AllnovaArrows";
import { useSearchParams } from "react-router-dom";
import FirstCatalogueInvitation from "./Catelog/FirstCatalogueInvitation";
import IdentityVerification from "./IdentityVerification";
import "./identity-verification.css";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
} from "@mui/material";
import ProfessionalCredentials from "./ProfessionalCredentials";
import ProfileStrength from "./ProfileStrength";
import "./profile-premium.css";
import { ContentSkeleton } from "../../components/loading/Loading";
import React, { useState, lazy, Suspense } from "react";
const ReviewSection = lazy(() => import("./Review/ReviewSection"));
import TabNav from "./TabNav";
import TipsSidebar from "./TipsSidebar";
import BannerSection from "./BannerSection";
import BasicInfoSection from "./BasicInfo/BasicInfoSection";
import BasicInfoModal from "./BasicInfo/BasicInfoModal";
import AboutMeSection from "./About/AboutMeSection";
import WorkExperienceSection from "./WorkExperience/WorkExperienceSection";
import SkillsSection from "./Skills/SkillsSection";
import ProfessionalClassifications from "./Skills/ProfessionalClassifications";
import ToolsSection from "./Tools/ToolsSection";
import CatelogSection from "./Catelog/CatelogSection";
import CreateCatalogue from "./Catelog/CreateCatalogue";
import ProjectsSection from "./Project/ProjectsSection";
import { ArrowLeft, Eye, Briefcase, Users, Pencil } from "lucide-react";
import { TabType, TabContent } from "../../types";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import {
	getFreelancerProfileInfo, getFreelancerSkills, getFreelancerTools,
	getFreelancerLanguages, getFreelancerEducation, getFreelancerRate,
	getFreelancerVerification, saveFreelancerProfileInfo,
	saveFreelancerTools, saveFreelancerVerification, updateFreelancerSkills, type FreelancerTool,
} from "../../services/freelancer-onboarding.service";
import { useAuthStore } from "../../store/useAuthStore";
import { useFreelancerPhoto } from "../../hooks/useFreelancerPhoto";
import { getApiErrorMessage } from "../../utils/apiError";
import { useNavigate } from "react-router-dom";
import type { CatalogueService } from "../../services/catalogue.service";

const TAB_DATA: Record<TabType, TabContent> = {
	Profile: {
		title: "Tips for a great profile",
		tips: [
			{ id: 1, text: "Mention your specialization and what makes you unique" },
			{ id: 2, text: "Share your years of experience and key achievements" },
			{ id: 3, text: "Use bullet points for easy scanning" },
			{ id: 4, text: "Highlight the tools and technologies you master" },
			{ id: 5, text: "Keep it clear, human, and authentic" },
		],
	},
	Portfolio: {
		title: "Make your work stand out",
		tips: [
			{ id: 1, text: "Start with your strongest and most relevant projects." },
			{ id: 2, text: "Explain the challenge, your contribution and the result." },
			{ id: 3, text: "Include real work samples or a link to the finished project." },
		],
	},
	Catalogue: {
		title: "Build a better service",
		tips: [
			{ id: 1, text: "Define one clear outcome your client will receive." },
			{ id: 2, text: "Set a realistic delivery time and specific deliverables." },
			{ id: 3, text: "Use original work samples that demonstrate your expertise." },
		],
	},
	Review: {
		title: "Managing Reviews",
		tips: [
			{ id: 1, text: "Always reply to feedback to show engagement" },
			{ id: 2, text: "Encourage clients to leave detailed reviews" },
		],
	},
};

const EditProfile: React.FC = () => {
	const user = useAuthStore((state) => state.user);
	const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const showCatalogueInvitation =
        searchParams.get("setup") === "catalogue";
	const queryClient = useQueryClient();
	const photo = useFreelancerPhoto(user?.id);
	const [notice, setNotice] = useState("");
        const [previewOpen, setPreviewOpen] = useState(false);

	const [saveError, setSaveError] = useState("");
	const [photoUploading, setPhotoUploading] = useState(false);
	const [profile, skills, tools, languages, education, rate, verification] = useQueries({
		queries: [
			{ queryKey: ["profile-info", user?.id], queryFn: getFreelancerProfileInfo, enabled: Boolean(user?.id) },
			{ queryKey: ["profile-skills", user?.id], queryFn: getFreelancerSkills, enabled: Boolean(user?.id) },
			{ queryKey: ["profile-tools", user?.id], queryFn: getFreelancerTools, enabled: Boolean(user?.id) },
			{ queryKey: ["profile-languages", user?.id], queryFn: getFreelancerLanguages, enabled: Boolean(user?.id) },
			{ queryKey: ["profile-education", user?.id], queryFn: getFreelancerEducation, enabled: Boolean(user?.id) },
			{ queryKey: ["profile-rate", user?.id], queryFn: getFreelancerRate, enabled: Boolean(user?.id) },
			{ queryKey: ["profile-verification", user?.id], queryFn: getFreelancerVerification, enabled: Boolean(user?.id) },
		],
	});
	const [activeTab, setActiveTab] = useState<TabType>("Profile");
	const [showProfileEdit, setShowProfileEdit] = useState(false);
	const [showBasicInfoModal, setShowBasicInfoModal] = useState(false);
	const [showProjectEdit, setShowProjectEdit] = useState(false);
	const [showCreateCatalogue, setShowCreateCatalogue] = useState(false);
	const [editingCatalogue, setEditingCatalogue] = useState<CatalogueService | null>(null);
	const [catalogueNotice, setCatalogueNotice] = useState("");
	const [showCatalogueEdit, setShowCatalogueEdit] = useState(false);

	const tabButtonText: Record<TabType, string> = {
		Profile: "Edit Profile",
		Portfolio: "Edit Project",
		Catalogue: "Edit Catalogue",
		Review: "Edit Review",
	};

	React.useEffect(() => {
		setShowProfileEdit(false);
		setShowProjectEdit(false);
		setShowCatalogueEdit(false);
	}, [activeTab]);

	const queries = [profile, skills, tools, languages, education, rate, verification];
	if (!user?.id) return <p role="alert" className="p-6">Sign in to view your profile.</p>;
	if (queries.some((query) => query.isPending)) return (
        <div className="nova-owner-profile">
            <div className="nova-owner-toolbar">
                <button type="button" className="nova-owner-back"
                    onClick={() => navigate("/applicants")}>
                    <ArrowLeft size={18}/> Back to dashboard
                </button>
            </div>
            <ContentSkeleton variant="form" label="Loading profile..."/>
        </div>
    );
	if (queries.some((query) => query.isError) || !profile.data || !skills.data || !tools.data || !languages.data || !education.data || !rate.data || !verification.data) {
		return <div className="p-6"><button type="button" className="nova-owner-back"
        onClick={() => navigate("/applicants")}>
        <ArrowLeft size={18}/> Back to dashboard
    </button>
    <p role="alert">Could not load your profile.</p><button className="underline" onClick={() => queries.forEach((query) => { if (query.isError) void query.refetch(); })}>Retry</button></div>;
	}

	const save = async (action: () => Promise<unknown>, key: string, errorPrefix = "") => {
		setNotice("");
		setSaveError("");
		try {
			await action();
			await queryClient.invalidateQueries({ queryKey: [key, user.id] });
			setNotice("Profile changes saved.");
			return true;
		} catch (error) {
			setSaveError(`${errorPrefix}${getApiErrorMessage(error, "Could not save your profile.")}`);
			return false;
		}
	};
	const profileData = profile.data;
	const skillsData = skills.data;
	const name = [user.firstName, user.lastName].filter(Boolean).join(" ");
	const initials = `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase() || "?";
	const firstEducation = education.data[0];
	const uploadPhoto = async (file: File) => {
		if (photoUploading) return;
		setPhotoUploading(true);
		setSaveError("");
		setNotice("");
		try {
			const form = new FormData();
			form.append("profile_photo", file);
			await saveFreelancerVerification(form);
			await queryClient.invalidateQueries({ queryKey: ["freelancer-profile-photo", user.id] });
			await queryClient.invalidateQueries({ queryKey: ["profile-strength", user.id] });
                        setNotice("Profile photo saved.");
		} catch (error) {
			setSaveError(getApiErrorMessage(error, "Could not upload your profile photo."));
		} finally {
			setPhotoUploading(false);
		}
	};

    if (showCatalogueInvitation) {
        return <FirstCatalogueInvitation
            onCreate={() => {
                setEditingCatalogue(null);
                setShowCreateCatalogue(true);
                setSearchParams(previous => {
                    const next = new URLSearchParams(previous);
                    next.delete("setup");
                    return next;
                }, { replace: true });
                window.scrollTo(0, 0);
            }}
            onSkip={() => navigate("/applicants", { replace: true })}
        />;
    }

	if (showCreateCatalogue) {
		return <CreateCatalogue initialService={editingCatalogue} onSaved={(published) => setCatalogueNotice(published ? "Catalogue published." : "Draft saved.")} onClose={() => {
                setShowCreateCatalogue(false);
                setActiveTab("Catalogue");
            }} />;
	}

	return (
		<div className="nova-owner-profile">
    <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        fullWidth
        maxWidth="md"
        aria-labelledby="nova-profile-preview-title"
        PaperProps={{
            sx: {
                borderRadius: "18px",
                overflow: "hidden"
            }
        }}
    >
        <DialogTitle
            id="nova-profile-preview-title"
            sx={{ fontSize: 18, fontWeight: 600 }}
        >
            Profile preview
        </DialogTitle>

        <DialogContent dividers>
            <div className="nova-preview-content">
                <div className="nova-preview-intro">
                    {photo.photo ? (
                        <img
                            src={photo.photo}
                            alt={name || "Profile photo"}
                            className="nova-preview-avatar"
                        />
                    ) : (
                        <span className="nova-preview-avatar nova-preview-initials">
                            {initials}
                        </span>
                    )}

                    <div>
                        <h2>{name || "Freelancer"}</h2>
                        <p className="nova-preview-title">
                            {profileData.title}
                        </p>
                        {user.country && <p>{user.country}</p>}
                        {rate.data.rate && rate.data.currency && (
                            <strong>
                                {rate.data.currency} {rate.data.rate}/hour
                            </strong>
                        )}
                    </div>
                </div>

                {profileData.shbio && (
                    <p className="nova-preview-summary">
                        {profileData.shbio}
                    </p>
                )}

                <section>
                    <h3>About</h3>
                    <p className="nova-preview-biography">
                        {profileData.bio || "No biography added yet."}
                    </p>
                </section>

                <section>
                    <h3>Skills and expertise</h3>
                    <div className="nova-preview-skills">
                        {skillsData.skills.map(skill => (
                            <span key={skill}>{skill}</span>
                        ))}
                    </div>
                    <p className="nova-preview-muted">
                        {skillsData.years_of_experience} years of experience
                    </p>
                </section>

                {tools.data.tools.length > 0 && (
                    <section>
                        <h3>Tools and technology</h3>
                        <div className="nova-preview-skills">
                            {tools.data.tools.map((tool, index) => (
                                <span key={index}>{tool.name}</span>
                            ))}
                        </div>
                    </section>
                )}

                {education.data.length > 0 && (
                    <section>
                        <h3>Education</h3>
                        {education.data.map((item, index) => (
                            <div className="nova-preview-education" key={index}>
                                <strong>{item.degree}</strong>
                                <p>{item.name}</p>
                            </div>
                        ))}
                    </section>
                )}

                {languages.data.languages.length > 0 && (
                    <section>
                        <h3>Languages</h3>
                        <div className="nova-preview-skills">
                            {languages.data.languages.map((item, index) => (
                                <span key={index}>
                                    {item.language} · {item.proficiency_level}
                                </span>
                            ))}
                        </div>
                    </section>
                )}

                <p className="nova-preview-muted">
                    Preview of your saved professional information.
                    Profile visibility settings still apply.
                </p>
            </div>
        </DialogContent>

        <DialogActions sx={{ padding: "16px 24px" }}>
            <Button
                variant="contained"
                disableElevation
                onClick={() => setPreviewOpen(false)}
                sx={{
                    backgroundColor: "#650b83",
                    textTransform: "none",
                    borderRadius: "9px",
                    "&:hover": { backgroundColor: "#510969" }
                }}
            >
                Back to my profile
            </Button>
        </DialogActions>
    </Dialog>


    <div className="nova-owner-toolbar">
        <button
            type="button"
            className="nova-owner-back"
            onClick={() => navigate("/applicants")}
        >
            <ArrowLeft size={18}/>
            <span>Back to dashboard</span>
        </button>

        <button
            type="button"
            className="nova-owner-preview-button"
            onClick={() => setPreviewOpen(true)}
        >
            <Eye size={18}/>
            <span>Preview profile</span>
        </button>
    </div>
<div className="nova-owner-hero"><BannerSection userId={user.id} profilePhotoSrc={photo.photo} profilePhotoFallback={initials} showVerifiedBadge={verification.data.identity_verification_status === "verified"} onPhotoChange={(file) => void uploadPhoto(file)} photoUploading={photoUploading} /><div className="nova-owner-identity">
						<div className="nova-owner-identity-copy">
							<h2 className="nova-owner-name">
								{name || "Your profile"}
							</h2>
							<p className="text-gray-500 text-sm">
								{profileData.title || "Professional title not provided"}
							</p>
							<p className="text-gray-500 text-sm">{profileData.shbio}</p>
							<IdentityVerification
        userId={user.id}
        status={verification.data.identity_verification_status}
    />
							{/* Edit Pen */}
							{activeTab === "Profile" && showProfileEdit && (
								<button type="button" onClick={() => navigate("/settings")} className="bg-white rounded-full p-1 shadow hover:bg-gray-100 transition">
									<Pencil size={15} /><span className="sr-only">Edit Name</span>
								</button>
							)}
						</div>
						{saveError && <p role="alert" className="text-sm text-red-600">{saveError}</p>}
						{notice && <p role="status" className="text-sm text-green-700">{notice}</p>}
						{photo.isError && <p role="alert" className="text-sm text-red-600">{getApiErrorMessage(photo.error, "Could not load your profile photo.")}</p>}
						<button
							className={`bg-[#650b83] text-white px-5 py-3 rounded-xl font-medium hover:bg-[#510969] transition mt-4 sm:mt-0 ${activeTab === "Review" ? "hidden" : ""}`}
							onClick={() => {
								if (activeTab === "Profile") setShowProfileEdit((v) => !v);
								if (activeTab === "Portfolio") setShowProjectEdit((v) => !v);
								if (activeTab === "Catalogue") setShowCatalogueEdit((v) => !v);
							}}
						>
							{tabButtonText[activeTab]}
						</button>
					</div></div>
			<div className="nova-owner-grid">
				<div className="nova-owner-sidebar">
					<ProfileStrength
                                            userId={user.id}
                                            onImprove={(section) => {
                                                if (section === "identity") {
                                                    navigate("/settings");
                                                    return;
                                                }

                                                if (section === "portfolio") {
                                                    setActiveTab("Portfolio");
                                                    return;
                                                }

                                                setActiveTab("Profile");

                                                if (["education", "languages", "rate"].includes(section)) {
                                                    setShowBasicInfoModal(true);
                                                    return;
                                                }

                                                if (section === "photo") {
                                                    window.scrollTo({ top: 0, behavior: "smooth" });
                                                    return;
                                                }

                                                setShowProfileEdit(true);

                                                window.setTimeout(() => {
                                                    document.getElementById(
                                                        section === "experience"
                                                            ? "nova-profile-experience"
                                                            : section === "categories"
                                                                ? "nova-profile-categories"
                                                                : section === "skills"
                                                                    ? "nova-profile-skills"
                                                                    : "nova-profile-about"
                                                    )?.scrollIntoView({
                                                        behavior: "smooth",
                                                        block: "start",
                                                    });
                                                }, 100);
                                            }}
                                        />
                                        <BasicInfoSection data={{
						location: user.country || null,
						languages: languages.data.languages.map((item) => `${item.language} (${item.proficiency_level})`),
						averageHourlyRate: rate.data.rate && rate.data.currency ? `${rate.data.currency} ${rate.data.rate}/hour` : null,
						totalJobsCompleted: null, recommendations: null,
						education: firstEducation?.name || null,
						educationDetail: firstEducation?.degree || null,
						certificationProvider: null, certification: null,
					}} additionalEducation={education.data.slice(1)} unavailableText="Not available" onEdit={activeTab === "Profile" ? () => setShowBasicInfoModal(true) : undefined} />
					{showBasicInfoModal && <BasicInfoModal key={user.id} onClose={() => setShowBasicInfoModal(false)} onChanged={(saved) => {
						void Promise.all(["profile-languages", "profile-education", "profile-rate", "profile-strength"].map((key) => queryClient.invalidateQueries({ queryKey: [key, user.id] })));
						if (saved) setNotice("Profile changes saved.");
					}} />}
				</div>
				<div className="nova-owner-main">
					<div className="nova-owner-shortcuts">
                      {[{title:"Build your portfolio",desc:"Showcase your best work",Icon:Briefcase,action:()=>setActiveTab("Portfolio")},{title:"Create a catalogue",desc:"Package your services",Icon:Users,action:()=>setActiveTab("Catalogue")}].map(({title,desc,Icon,action})=>(
                        <button type="button" key={title} onClick={action} className="flex items-center gap-3 text-left bg-white border border-gray-100 rounded-2xl p-4 hover:border-purple-300 transition shadow-sm">
                          <span className="p-2 rounded-xl bg-purple-50 text-[#650b83]"><Icon size={20}/></span><span className="flex-1 min-w-0"><span className="block text-sm font-semibold text-gray-900">{title}</span><span className="block text-xs text-gray-500 mt-1">{desc}</span></span><ArrowRight size={16} className="text-[#650b83] shrink-0"/>
                        </button>))}
                    </div>
					<TabNav activeTab={activeTab} setActiveTab={setActiveTab} />

					<div className="flex flex-col ">
						<div className="flex-1">
							{activeTab === "Profile" && (
								<>
									<div className="nova-owner-about-layout">
										<div className="nova-owner-overview-tips">
											<TipsSidebar
												title={TAB_DATA[activeTab].title}
												tips={TAB_DATA[activeTab].tips}
											/>
										</div>
										<div id="nova-profile-about" className="flex-1 min-w-0"><AboutMeSection
											showEdit={true}
											bio={profileData.bio || ""}
											title={profileData.title || ""}
											shortBio={profileData.shbio || ""}
											experience={skillsData.years_of_experience}
											languages={languages.data.languages.map((item) => item.language)}
											tools={tools.data.tools}
											saveError={saveError}
											onSaveBio={async (bio, title, shortBio, experience) => {
												const profileSaved = await save(() => saveFreelancerProfileInfo({ title, shbio: shortBio, bio }), "profile-info");
												if (!profileSaved) return false;
												if (experience === skillsData.years_of_experience) return true;
												return save(() => updateFreelancerSkills({ years_of_experience: experience }), "profile-skills", "About Me was saved, but years of experience was not: ");
											}}
											onSaveTools={(items: FreelancerTool[]) => save(() => saveFreelancerTools(items), "profile-tools")}
										/></div>
									</div>
									<div id="nova-profile-skills" className="mt-6">
										<SkillsSection showEdit={true} skills={skillsData.skills} specializations={skillsData.specialization} saveError={saveError} onSave={(items, specialization) => {
											const changes: Parameters<typeof updateFreelancerSkills>[0] = {};
											if (JSON.stringify(items) !== JSON.stringify(skillsData.skills)) changes.skills = items;
											if (JSON.stringify(specialization) !== JSON.stringify(skillsData.specialization)) changes.specialization = specialization;
											return Object.keys(changes).length ? save(() => updateFreelancerSkills(changes), "profile-skills") : Promise.resolve(true);
										}} />

									</div>
									<div id="nova-profile-categories" className="mt-6">
										<ProfessionalClassifications />
									</div>
									<div id="nova-profile-experience" className="mt-6">
										<WorkExperienceSection key={user.id} userId={user.id} showEdit={true} />

                                        <ProfessionalCredentials userId={user.id}/>

									</div>
								</>
							)}
							{activeTab === "Portfolio" && (
								<div className="nova-workspace-layout">
									<div className="w-full xl:w-auto order-1 xl:order-2">
										<TipsSidebar
											title={TAB_DATA[activeTab].title}
											tips={TAB_DATA[activeTab].tips}
										/>
									</div>
									<div className="flex-1">
										<ProjectsSection key={user.id} userId={user.id} showEdit={showProjectEdit} />
									</div>
								</div>
							)}
							{activeTab === "Catalogue" && (
								<div className="nova-workspace-layout">
									<div className="w-full xl:w-auto order-1 xl:order-2">
										<TipsSidebar
											title={TAB_DATA[activeTab].title}
											tips={TAB_DATA[activeTab].tips}
										/>
									</div>
									<div className="flex-1">
										<CatelogSection
											key={user.id}
											userId={user.id}
											notice={catalogueNotice}
											onCreate={(service) => { setCatalogueNotice(""); setEditingCatalogue(service); setShowCreateCatalogue(true); }}
											showEdit={showCatalogueEdit}
										/>
									</div>
								</div>
							)}
							{activeTab === "Review" && (
								<div className="flex flex-col-reverse lg:flex-row gap-6 mt-6">
									<div className="w-full xl:w-auto order-1 xl:order-2">
										<TipsSidebar
											title={TAB_DATA[activeTab].title}
											tips={TAB_DATA[activeTab].tips}
										/>
									</div>
									<div className="flex-1">
										<Suspense fallback={<div>Loading reviews...</div>}>
											<ReviewSection />
										</Suspense>
									</div>
								</div>
							)}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default EditProfile;
