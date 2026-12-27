import { ContentSkeleton } from "../../../../components/loading/Loading";
import { api } from "../../../../lib/axios";
import React, { useEffect, useState } from "react";
import { Dialog, IconButton } from "@mui/material";
import {
    Close,
    LocationOn,
    FavoriteBorder,
    Favorite,
    Message,
    WorkOutline,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import SecureAvatar from "../../../../components/SecureAvatar";
import { useAuthStore } from "../../../../store/useAuthStore";
import { getTalent, getTalentPortfolioImage } from "../../../../services/talent.service";
import type { PortfolioProject } from "../../../../services/portfolio.service";
import {
    createDirectConversation,
    updateConversationPreferences,
} from "../../../../services/messaging.service";

function PortfolioImage({ project, talentId, userId, slot }: { project: PortfolioProject; talentId: string; userId?: string; slot: "one" | "two" }) {
    const image = useQuery({
        queryKey: ["talent-portfolio-image", userId, talentId, project.id, project.updated_at, slot],
        queryFn: () => getTalentPortfolioImage(talentId, project.id, slot),
        enabled: Boolean(userId && (slot === "one" ? project.has_image_one : project.has_image_two)),
        retry: false,
    });
    const [url, setUrl] = useState("");
    useEffect(() => {
        if (!image.data) { setUrl(""); return; }
        const next = URL.createObjectURL(image.data);
        setUrl(next);
        return () => URL.revokeObjectURL(next);
    }, [image.data]);
    return <>
        {url && <img src={url} alt={(slot === "one" ? project.image_one_title : project.image_two_title) || project.title} className="w-full h-48 object-cover" />}
        {image.isError && <p role="alert" className="text-sm text-red-600 p-3">Could not load project image.</p>}
    </>;
}

function PortfolioCard({ project, talentId, userId }: { project: PortfolioProject; talentId: string; userId?: string }) {
    return <article className="border border-gray-200 rounded-lg overflow-hidden">
        <PortfolioImage project={project} talentId={talentId} userId={userId} slot="one" />
        <PortfolioImage project={project} talentId={talentId} userId={userId} slot="two" />
        <div className="p-4">
            <h4 className="font-semibold">{project.title}</h4>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{project.description}</p>
            <p className="text-sm text-gray-500 mt-2">{project.skills.join(", ")}</p>
            {project.link && <a className="text-red-500 underline text-sm" href={project.link} target="_blank" rel="noopener noreferrer">View project</a>}
        </div>
    </article>;
}

interface FreelancerInformationOverlayProps {
    open: boolean;
    onClose: () => void;
    freelancer: {
        id: string;
        name: string;
        title: string;
        profileImage: string;
        rating: number;
        jobCount: number;
        location: string;
        responseTime: string;
        hourlyRate: number;
        currency?: string | null;
        yearsOfExperience?: number;
        skills?: string[];
        jobsCompleted: number;
        totalEarnings: number;
        totalHours: number;
        about: string;
        certifications: string[];
        isAvailable: boolean;
    };
    isSaved?: boolean;
    saving?: boolean;
    saveError?: boolean;
    onToggleSave?: (id: string) => void;
}

const FreelancerInformationOverlay: React.FC<
    FreelancerInformationOverlayProps
> = ({
    open,
    onClose,
    freelancer,
    isSaved = false,
    saving = false,
    saveError = false,
    onToggleSave,
}) => {
    const navigate = useNavigate();
    const userId = useAuthStore((state) => state.user?.id);
    const detail = useQuery({
        queryKey: ["talent-detail", userId, freelancer.id],
        queryFn: () => getTalent(freelancer.id),
        enabled: Boolean(open && userId),
        retry: false,
        staleTime: 0,
    });

    const cover = useQuery({ queryKey: ["talent-cover", userId, freelancer.id], queryFn: async () => (await api.get<Blob>(`/freelance/talents/${encodeURIComponent(freelancer.id)}/cover-photo/`, { responseType: "blob" })).data, enabled: Boolean(open && userId && detail.isSuccess && detail.data?.cover_photo), retry: false, staleTime: 0 });
    const [coverUrl, setCoverUrl] = useState<{ id: string; url: string } | null>(null);
    useEffect(() => { if (!open || !cover.data || cover.isError || !detail.data?.cover_photo || detail.isError) { setCoverUrl(null); return; } const url = URL.createObjectURL(cover.data); setCoverUrl({ id: `${userId}:${freelancer.id}`, url }); return () => URL.revokeObjectURL(url); }, [open, cover.data, cover.isError, detail.data?.cover_photo, detail.isError, userId, freelancer.id]);
    const [activeTab, setActiveTab] = useState<
        "about" | "portfolio" | "experience" | "reviews"
    >("about");

    const [startingChat, setStartingChat] = useState(false);
    const [chatError, setChatError] = useState("");

    const handleMessage = async () => {
        if (startingChat) return;

        setStartingChat(true);
        setChatError("");

        try {
            const conversation =
                await createDirectConversation(freelancer.id);

            if (conversation.is_archived) {
                await updateConversationPreferences(
                    conversation.id,
                    { is_archived: false }
                );
            }

            onClose();
            navigate(`/clients/messages/${conversation.id}`);
        } catch (error) {
            setChatError(
                (error as { message?: string }).message ||
                "Unable to start conversation. Please try again."
            );
        } finally {
            setStartingChat(false);
        }
    };

    const tabs = [
        { id: "about", label: "About" },
        { id: "portfolio", label: "Portfolio" },
        { id: "experience", label: "Experience" },
        { id: "reviews", label: "Reviews" },
    ] as const;

    const rateLabel =
        Number.isFinite(freelancer.hourlyRate) &&
        freelancer.currency
            ? `${freelancer.currency} ${freelancer.hourlyRate.toFixed(2)}`
            : "Not specified";

    return (
        <Dialog
            open={open}
            onClose={startingChat ? undefined : onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    maxHeight: "90vh",
                },
            }}
        >
            <div className="p-5 sm:p-8">
                {open && detail.isSuccess && detail.data?.cover_photo && !cover.isError && coverUrl?.id === `${userId}:${freelancer.id}` && <img src={coverUrl.url} alt="Freelancer cover" className="w-full h-40 sm:h-52 object-cover rounded-xl mb-5" />}
                {saveError && <p role="alert" className="text-red-600 mb-4">Could not update saved talent. Please try again.</p>}
                <div className="flex items-start justify-between mb-6">
                    <div className="flex items-start gap-4">
                        <SecureAvatar
                            name={freelancer.name}
                            endpoint={
                                freelancer.profileImage
                                    ? `/freelance/talents/${freelancer.id}/photo/`
                                    : null
                            }
                            size={80}
                        />

                        <div>
                            <h2 className="text-2xl font-semibold mb-1">
                                {freelancer.name}
                            </h2>

                            <p className="text-gray-600 mb-2">
                                {freelancer.title}
                            </p>

                            <div className="flex items-center gap-1 text-sm text-gray-500">
                                <LocationOn sx={{ fontSize: 16 }} />
                                <span>{freelancer.location}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {onToggleSave && (
                            <IconButton
                                disabled={saving}
                                aria-label={isSaved ? "Remove saved talent" : "Save talent"}
                                onClick={() =>
                                    onToggleSave(freelancer.id)
                                }
                                sx={{
                                    color: isSaved
                                        ? "#ef4444"
                                        : "#9ca3af",
                                }}
                            >
                                {isSaved
                                    ? <Favorite />
                                    : <FavoriteBorder />}
                            </IconButton>
                        )}

                        <IconButton
                            onClick={onClose}
                            disabled={startingChat}
                            aria-label="Close profile"
                        >
                            <Close />
                        </IconButton>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <h3 className="text-xl font-bold mb-1">
                            {rateLabel}
                        </h3>
                        <p className="text-sm text-gray-600">
                            Price per hour
                        </p>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-lg">
                        <h3 className="text-xl font-bold mb-1">
                            {freelancer.yearsOfExperience != null
                                ? `${freelancer.yearsOfExperience} years`
                                : "Not specified"}
                        </h3>
                        <p className="text-sm text-gray-600">
                            Experience
                        </p>
                    </div>
                </div>

                <div className="border-b border-gray-200 mb-6">
                    <div className="flex gap-4 sm:gap-8 overflow-x-auto">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`pb-4 font-medium relative ${
                                    activeTab === tab.id
                                        ? "text-gray-900"
                                        : "text-gray-500"
                                }`}
                            >
                                {tab.label}

                                {activeTab === tab.id && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900" />
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="mb-8 max-h-96 overflow-y-auto">
                    {detail.isPending && <ContentSkeleton variant="cards" label="Loading profile..."/>}
                    {detail.isError && <p role="alert">Could not load this profile. <button className="underline" onClick={() => void detail.refetch()}>Retry</button></p>}
                    {detail.isSuccess && activeTab === "about" && (
                        <div>
                            <h3 className="text-xl font-semibold mb-4">
                                About {freelancer.name}
                            </h3>

                            <p className="text-gray-700 leading-relaxed mb-6 whitespace-pre-wrap">
                                {detail.data.bio || detail.data.shbio || "No biography provided."}
                            </p>

                            <h4 className="font-semibold mb-3">
                                Skills
                            </h4>

                            <div className="flex flex-wrap gap-2">
                                {freelancer.skills?.length
                                    ? freelancer.skills.map((skill) => (
                                        <span
                                            key={skill}
                                            className="px-3 py-1 bg-gray-100 rounded-full text-sm"
                                        >
                                            {skill}
                                        </span>
                                    ))
                                    : (
                                        <p className="text-gray-500 text-sm">
                                            No skills listed.
                                        </p>
                                    )}
                            </div>
                            {detail.data && (detail.data.professional_categories?.length || detail.data.professional_subcategories?.length) ? <div className="mt-4"><h4 className="font-semibold mb-2">Professional categories</h4><div className="flex flex-wrap gap-2">{detail.data.professional_categories?.map((item) => <span key={`category-${item.id}`} className="px-3 py-1 bg-gray-100 rounded-full text-sm">{item.name}</span>)}{detail.data.professional_subcategories?.map((item) => <span key={`subcategory-${item.id}`} className="px-3 py-1 bg-purple-50 rounded-full text-sm">{item.name}</span>)}</div></div> : null}
                            <h4 className="font-semibold mt-6 mb-3">Tools</h4>
                            <p className="text-sm text-gray-700">{detail.data.tools.map((item) => [item.name, item.proficiency_level].filter(Boolean).join(" - ")).join(", ") || "No tools listed."}</p>
                            <h4 className="font-semibold mt-6 mb-3">Languages</h4>
                            <p className="text-sm text-gray-700">{detail.data.languages.map((item) => [item.language, item.proficiency_level].filter(Boolean).join(" - ")).join(", ") || "No languages listed."}</p>
                            <h4 className="font-semibold mt-6 mb-3">Published services</h4>
                            {detail.data.published_services.length ? detail.data.published_services.map((service) => <div key={service.id} className="border border-gray-200 rounded-lg p-4 mb-2"><p className="font-medium">{service.title}</p><p className="text-sm text-gray-700">{service.summary}</p></div>) : <p className="text-sm text-gray-500">No published services.</p>}
                        </div>
                    )}

                    {detail.isSuccess && activeTab === "portfolio" && (
                        detail.data.portfolio.length
                            ? <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{detail.data.portfolio.map((project) => <PortfolioCard key={project.id} project={project} talentId={freelancer.id} userId={userId} />)}</div>
                            : <p className="text-center py-12 text-gray-500">No portfolio projects yet.</p>
                    )}

                    {detail.isSuccess && activeTab === "experience" && (
                        <div className="space-y-4">
                            <h3 className="font-semibold">Work experience</h3>
                            {detail.data.work_experience.length ? detail.data.work_experience.map((item, index) => <div key={index} className="border border-gray-200 rounded-lg p-4"><p className="font-medium">{item.jobTitle} {item.company && `- ${item.company}`}</p><p className="text-sm text-gray-500">{item.startMonth} {item.startYear} - {item.stillWorking ? "Present" : `${item.endMonth || ""} ${item.endYear || ""}`}</p><p className="text-sm text-gray-700 whitespace-pre-wrap">{item.jobDescription}</p></div>) : <p className="text-sm text-gray-500">No work experience listed.</p>}
                            <h3 className="font-semibold">Education</h3>
                            {detail.data.education.length ? detail.data.education.map((item, index) => <div key={index} className="border border-gray-200 rounded-lg p-4"><p className="font-medium">{item.degree}</p><p className="text-sm text-gray-700">{item.name}</p><p className="text-sm text-gray-500">{item.start_date} - {item.cs ? "Present" : item.end_date}</p></div>) : <p className="text-sm text-gray-500">No education listed.</p>}
                        </div>
                    )}

                    {detail.isSuccess && activeTab === "reviews" && (
                        detail.data.reviews.length ? <div className="space-y-4">{detail.data.reviews.map((review) => <div key={review.id} className="border border-gray-200 rounded-lg p-4"><p className="font-medium">{review.rating}/5</p><p className="text-sm text-gray-700 whitespace-pre-wrap">{review.comment}</p></div>)}</div> : <p className="text-center py-12 text-gray-500">No client reviews yet.</p>
                    )}
                </div>

                {chatError && (
                    <p
                        role="alert"
                        className="text-red-600 text-sm mb-4"
                    >
                        {chatError}
                    </p>
                )}

                <div className="flex flex-wrap justify-between gap-4">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={startingChat}
                        className="px-6 py-3 border-2 border-gray-200 text-gray-700 rounded-lg font-medium"
                    >
                        Close
                    </button>

                    <div className="flex flex-wrap gap-4">
                        <button
                            type="button"
                            onClick={handleMessage}
                            disabled={startingChat || !detail.isSuccess}
                            className="px-6 py-3 border-2 border-red-500 text-red-500 rounded-lg font-medium hover:bg-red-50 flex items-center gap-2 disabled:opacity-50"
                        >
                            <Message sx={{ fontSize: 20 }} />
                            {startingChat
                                ? "Opening chat..."
                                : "Message"}
                        </button>

                        <button
                            type="button"
                            onClick={() => { onClose(); navigate("/clients/projects"); }}
                            title="Hire from a proposal submitted to your job."
                            className="px-6 py-3 bg-red-500 text-white rounded-lg font-medium flex items-center gap-2"
                        >
                            <WorkOutline sx={{ fontSize: 20 }} />
                            Review proposals to hire
                        </button>
                    </div>
                </div>
            </div>
        </Dialog>
    );
};

export default FreelancerInformationOverlay;
