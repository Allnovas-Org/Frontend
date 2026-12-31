import { AllnovaSignatureArrow as ArrowUpRight } from "../../../../shared/ui/AllnovaArrows";
import React from "react";
import { Heart, Star, UserRound } from "lucide-react";
import SecureAvatar from "./SecureAvatar";
import "./freelancer-premium.css";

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
            ? `${currency || ""} ${hourlyRate.toFixed(2)}`.trim()
            : null;

    const hasRating =
        rating != null && Number.isFinite(rating);

    return (
        <article className="nova-talent-card">
            <div className="nova-talent-card-banner" aria-hidden="true">
                <div className="nova-talent-banner-ring" />
                <div className="nova-talent-banner-ring second" />
                <div className="nova-talent-banner-sphere" />
            </div>

            {onToggleSave && (
                <button
                    type="button"
                    className={`nova-talent-save ${isSaved ? "is-saved" : ""}`}
                    disabled={saving}
                    aria-pressed={isSaved}
                    aria-label={isSaved ? "Remove saved talent" : "Save talent"}
                    onClick={(event) => {
                        event.stopPropagation();
                        onToggleSave(id);
                    }}
                >
                    <Heart size={19} fill={isSaved ? "currentColor" : "none"} />
                </button>
            )}

            <div className="nova-talent-card-body">
                <div className="nova-talent-avatar">
                    <SecureAvatar
                        name={name}
                        endpoint={
                            profileImage
                                ? `/freelance/talents/${encodeURIComponent(id)}/photo/`
                                : null
                        }
                        size={76}
                    />
                </div>

                <div className="nova-talent-identity">
                    <h3>{name}</h3>
                    <p>{title || "Professional title not specified"}</p>
                </div>

                <div className="nova-talent-rating">
                    {hasRating ? (
                        <>
                            <Star size={15} fill="#eab308" color="#eab308" />
                            <span>
                                {rating}/5
                                {jobCount != null && Number.isFinite(jobCount)
                                    ? ` (${jobCount} jobs)`
                                    : ""}
                            </span>
                        </>
                    ) : (
                        <>
                            <UserRound size={15} />
                            <span>Not yet rated</span>
                        </>
                    )}
                </div>

                <div className="nova-talent-skills">
                    {skills.slice(0, 4).map((skill, index) => (
                        <span key={index}>{skill}</span>
                    ))}
                    {skills.length > 4 && (
                        <span>+{skills.length - 4}</span>
                    )}
                </div>

                <div className="nova-talent-card-footer">
                    <div className="nova-talent-rate">
                        <span className="nova-talent-rate-label">
                            Hourly rate
                        </span>
                        <strong>
                            {rateLabel || "Not specified"}
                            {rateLabel && <small>/hr</small>}
                        </strong>
                    </div>

                    {onSeeMore && (
                        <button
                            type="button"
                            className="nova-talent-profile-button"
                            onClick={(event) => {
                                event.stopPropagation();
                                onSeeMore(id);
                            }}
                        >
                            View Profile
                            <ArrowUpRight size={16} />
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
};

export default FreelancerCard;
