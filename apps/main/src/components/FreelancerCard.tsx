import React from "react";
import {
    Star,
    ArrowForward,
    Favorite,
    FavoriteBorder,
} from "@mui/icons-material";
import { IconButton } from "@mui/material";
import SecureAvatar from "./SecureAvatar";

interface FreelancerCardProps {
    id: string;
    name: string;
    title: string;
    profileImage?: string | null;
    rating?: number | null;
    jobCount?: number | null;
    skills: string[];
    hourlyRate?: number | null;
    currency?: string | null;
    isSaved?: boolean;
    saving?: boolean;
    onToggleSave?: (id: string) => void;
    onSeeMore?: (id: string) => void;
}

const FreelancerCard: React.FC<FreelancerCardProps> = ({
    id,
    name,
    title,
    profileImage,
    rating,
    jobCount,
    skills,
    hourlyRate,
    currency,
    isSaved = false,
    saving = false,
    onToggleSave,
    onSeeMore,
}) => {

    const rateLabel =
        hourlyRate != null && Number.isFinite(hourlyRate)
            ? `${currency || ""} ${hourlyRate.toFixed(2)}/hr`.trim()
            : "Rate not specified";

    return (
        <div className="bg-white rounded-xl p-5 border border-gray-200 hover:shadow-md transition-all cursor-pointer group relative">
            {onToggleSave && (
                <IconButton
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggleSave(id);
                    }}
                    className="absolute top-3 right-3"
                    size="small"
                    disabled={saving}
                    aria-label={isSaved ? "Remove saved talent" : "Save talent"}
                    sx={{
                        color: isSaved ? "#ef4444" : "#d1d5db",
                        "&:hover": {
                            backgroundColor: isSaved
                                ? "#fee2e2"
                                : "#f3f4f6",
                        },
                    }}
                >
                    {isSaved ? (
                        <Favorite sx={{ fontSize: 20 }} />
                    ) : (
                        <FavoriteBorder sx={{ fontSize: 20 }} />
                    )}
                </IconButton>
            )}

            <div className="flex items-start gap-3 mb-4">
               <SecureAvatar
    name={name}
    endpoint={
        profileImage
            ? `/freelance/talents/${id}/photo/`
            : null
    }
    size={48}
/>

                <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">
                        {name}
                    </h3>
                    <p className="text-sm text-gray-600">
                        {title}
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-1 mb-4">
                {rating != null ? (
                    <>
                        <Star
                            sx={{
                                fontSize: 16,
                                color: "#fbbf24",
                            }}
                        />
                        <span className="text-sm font-medium">
                            {rating}/5
                            {jobCount != null
                                ? ` (${jobCount} jobs)`
                                : ""}
                        </span>
                    </>
                ) : (
                    <span className="text-sm text-gray-500">
                        Rating unavailable
                    </span>
                )}
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
                {skills.slice(0, 4).map((skill, index) => (
                    <span
                        key={index}
                        className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                    >
                        {skill}
                    </span>
                ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <span className="text-lg font-semibold">
                    {rateLabel}
                </span>

                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onSeeMore?.(id);
                    }}
                    className="text-red-500 font-medium flex items-center gap-1 hover:gap-2 transition-all"
                >
                    See more
                    <ArrowForward sx={{ fontSize: 16 }} />
                </button>
            </div>
        </div>
    );
};

export default FreelancerCard;