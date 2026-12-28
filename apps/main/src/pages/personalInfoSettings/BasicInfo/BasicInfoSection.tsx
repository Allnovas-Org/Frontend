import React from "react";
import {
    Pencil,
    MapPin,
    Languages,
    Wallet,
    GraduationCap,
    Briefcase,
} from "lucide-react";

export interface BasicInfoSectionData {
    location: string | null;
    languages: string[];
    averageHourlyRate: string | null;
    totalJobsCompleted: string | null;
    recommendations: string | null;
    education: string | null;
    educationDetail: string | null;
    certificationProvider: string | null;
    certification: string | null;
}

interface BasicInfoSectionProps {
    data: BasicInfoSectionData;
    isLoading?: boolean;
    languageError?: boolean;
    unavailableText?: string;
    additionalEducation?: Array<{
        id: number;
        name: string;
        degree: string;
    }>;
    onEdit?: () => void;
}

const BasicInfoSection: React.FC<BasicInfoSectionProps> = ({
    data,
    isLoading = false,
    languageError = false,
    additionalEducation = [],
    onEdit,
}) => {
    const languages = isLoading
        ? "Loading..."
        : languageError
            ? "Could not load languages"
            : data.languages.join(", ") || "Not added yet";

    return (
        <section className="nova-profile-details">
            <header className="nova-profile-section-header">
                <h3>Professional details</h3>

                {onEdit && (
                    <button
                        type="button"
                        className="nova-profile-edit"
                        onClick={onEdit}
                    >
                        <Pencil size={13}/>
                        Edit
                    </button>
                )}
            </header>

            <div className="nova-profile-detail">
                <span className="nova-profile-detail-icon">
                    <MapPin size={18}/>
                </span>
                <div>
                    <small>Location</small>
                    <strong>{data.location || "Not provided"}</strong>
                </div>
            </div>

            <div className="nova-profile-detail">
                <span className="nova-profile-detail-icon">
                    <Wallet size={18}/>
                </span>
                <div>
                    <small>Hourly rate</small>
                    <strong>
                        {data.averageHourlyRate || "Not set yet"}
                    </strong>
                </div>
            </div>

            <div className="nova-profile-detail">
                <span className="nova-profile-detail-icon">
                    <Languages size={18}/>
                </span>
                <div>
                    <small>Languages</small>
                    <strong>{languages}</strong>
                </div>
            </div>

            {data.totalJobsCompleted &&
                !/unavailable|not available/i.test(
                    data.totalJobsCompleted
                ) && (
                <div className="nova-profile-detail">
                    <span className="nova-profile-detail-icon">
                        <Briefcase size={18}/>
                    </span>
                    <div>
                        <small>Completed projects</small>
                        <strong>{data.totalJobsCompleted}</strong>
                    </div>
                </div>
            )}

            <div className="nova-profile-education">
                <header className="nova-profile-section-header">
                    <h3>
                        <GraduationCap size={19}/>
                        Education
                    </h3>

                    {onEdit && (
                        <button
                            type="button"
                            className="nova-profile-edit"
                            onClick={onEdit}
                        >
                            {data.education ? "Manage" : "+ Add"}
                        </button>
                    )}
                </header>

                {data.education ? (
                    <div className="nova-profile-education-entry">
                        <strong>{data.education}</strong>
                        {data.educationDetail && (
                            <p>{data.educationDetail}</p>
                        )}
                    </div>
                ) : (
                    <p className="nova-profile-empty-text">
                        Add your academic qualifications.
                    </p>
                )}

                {additionalEducation.map((entry) => (
                    <div
                        key={entry.id}
                        className="nova-profile-education-entry"
                    >
                        <strong>{entry.name}</strong>
                        <p>{entry.degree}</p>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default BasicInfoSection;
