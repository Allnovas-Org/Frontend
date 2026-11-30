import React, { useState } from "react";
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
import SecureAvatar from "../../../../components/SecureAvatar";
import {
    createDirectConversation,
    updateConversationPreferences,
} from "../../../../services/messaging.service";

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
    onToggleSave?: (id: string) => void;
}

const FreelancerInformationOverlay: React.FC<
    FreelancerInformationOverlayProps
> = ({
    open,
    onClose,
    freelancer,
    isSaved = false,
    onToggleSave,
}) => {
    const navigate = useNavigate();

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
                    {activeTab === "about" && (
                        <div>
                            <h3 className="text-xl font-semibold mb-4">
                                About {freelancer.name}
                            </h3>

                            <p className="text-gray-700 leading-relaxed mb-6 whitespace-pre-wrap">
                                {freelancer.about}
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
                        </div>
                    )}

                    {activeTab === "portfolio" && (
                        <div className="text-center py-12 text-gray-500">
                            Portfolio information is not available yet.
                        </div>
                    )}

                    {activeTab === "experience" && (
                        <div className="text-center py-12 text-gray-500">
                            {freelancer.yearsOfExperience != null
                                ? `${freelancer.yearsOfExperience} years of experience`
                                : "Experience information is not available yet."}
                        </div>
                    )}

                    {activeTab === "reviews" && (
                        <div className="text-center py-12 text-gray-500">
                            Review information is not available yet.
                        </div>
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
                            disabled={startingChat}
                            className="px-6 py-3 border-2 border-red-500 text-red-500 rounded-lg font-medium hover:bg-red-50 flex items-center gap-2 disabled:opacity-50"
                        >
                            <Message sx={{ fontSize: 20 }} />
                            {startingChat
                                ? "Opening chat..."
                                : "Message"}
                        </button>

                        <button
                            type="button"
                            disabled
                            title="Hiring functionality is not connected yet"
                            className="px-6 py-3 bg-red-500 text-white rounded-lg font-medium flex items-center gap-2 disabled:opacity-50"
                        >
                            <WorkOutline sx={{ fontSize: 20 }} />
                            Hire Now
                        </button>
                    </div>
                </div>
            </div>
        </Dialog>
    );
};

export default FreelancerInformationOverlay;