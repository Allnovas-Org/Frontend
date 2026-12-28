import React, { useCallback, useEffect, useState } from "react";
import { Briefcase, Plus, Trash2 } from "lucide-react";
import type { WorkExperience } from "../../../../../types";
import type { FreelancerOnboardingStepProps } from "./types";
import {
    getFreelancerWorkExperience,
    saveFreelancerWorkExperience,
} from "../../../../../services/freelancer-onboarding.service";
import { getApiErrorMessage } from "../../../../../utils/apiError";

const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const year = new Date().getFullYear();

const blank = (): WorkExperience => ({
    jobTitle: "",
    company: "",
    jobDescription: "",
    stillWorking: false,
    startMonth: "",
    startYear: "",
    endMonth: "",
    endYear: "",
});

export default function WorkExperienceStep({
    registerSave,
    onError,
}: FreelancerOnboardingStepProps) {
    const [items, setItems] = useState<WorkExperience[]>([]);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        let active = true;

        getFreelancerWorkExperience()
            .then((result) => {
                if (!active) return;
                setItems(result.work);
                setLoaded(true);
            })
            .catch((error) => {
                if (active) onError(getApiErrorMessage(
                    error, "Could not load your work experience."
                ));
            });

        return () => { active = false; };
    }, [onError]);

    const update = (
        index: number,
        changes: Partial<WorkExperience>
    ) => {
        setItems((previous) => previous.map(
            (item, i) => i === index
                ? { ...item, ...changes }
                : item
        ));
    };

    const save = useCallback(async () => {
        if (!loaded) {
            throw new Error("Work experience has not loaded.");
        }

        for (const [index, item] of items.entries()) {
            if (
                !item.jobTitle.trim() ||
                !item.company.trim() ||
                !item.jobDescription.trim()
            ) {
                throw new Error(
                    `Complete the role, organisation and description for experience ${index + 1}.`
                );
            }

            if (
                !months.includes(item.startMonth) ||
                !/^\d{4}$/.test(item.startYear) ||
                Number(item.startYear) < 1900 ||
                Number(item.startYear) > year
            ) {
                throw new Error("Choose a valid employment start date.");
            }

            if (!item.stillWorking) {
                if (
                    !months.includes(item.endMonth) ||
                    !/^\d{4}$/.test(item.endYear) ||
                    Number(item.endYear) < 1900 ||
                    Number(item.endYear) > year
                ) {
                    throw new Error("Choose a valid employment end date.");
                }

                const start = Number(item.startYear) * 12 +
                    months.indexOf(item.startMonth);

                const end = Number(item.endYear) * 12 +
                    months.indexOf(item.endMonth);

                if (end < start) {
                    throw new Error("End date cannot precede start date.");
                }
            }
        }

        await saveFreelancerWorkExperience(
            items.map((item) => ({
                ...item,
                jobTitle: item.jobTitle.trim(),
                company: item.company.trim(),
                jobDescription: item.jobDescription.trim(),
                endMonth: item.stillWorking ? "" : item.endMonth,
                endYear: item.stillWorking ? "" : item.endYear,
            }))
        );
    }, [items, loaded]);

    useEffect(() => {
        registerSave(8, save);
    }, [registerSave, save]);

    if (!loaded) {
        return <p className="text-sm text-gray-500">
            Loading saved work experience...
        </p>;
    }

    return (
        <section className="nova-experience">
            <div className="nova-experience-note">
                <Briefcase size={21}/>
                <div>
                    <strong>Experience comes in many forms.</strong>
                    <p>
                        Include employment, freelance projects,
                        internships, volunteer work or self-employment.
                        You can also skip this section.
                    </p>
                </div>
            </div>

            {items.length === 0 && (
                <div className="nova-experience-empty">
                    <Briefcase size={32}/>
                    <h3>No work experience added</h3>
                    <p>Add a role to showcase your professional journey.</p>
                </div>
            )}

            {items.map((item, index) => (
                <article
                    key={index}
                    className="nova-experience-card"
                >
                    <div className="nova-experience-card-header">
                        <h3>Experience {index + 1}</h3>
                        <button
                            type="button"
                            aria-label={`Remove experience ${index + 1}`}
                            onClick={() => {
                                if (window.confirm(
                                    "Remove this experience from the list?"
                                )) {
                                    setItems((previous) =>
                                        previous.filter((_, i) => i !== index)
                                    );
                                }
                            }}
                        >
                            <Trash2 size={17}/>
                        </button>
                    </div>

                    <div className="nova-experience-grid">
                        <label>
                            Job title
                            <input
                                value={item.jobTitle}
                                maxLength={100}
                                placeholder="e.g. Product Designer"
                                onChange={(e) => update(index, {
                                    jobTitle: e.target.value,
                                })}
                            />
                        </label>

                        <label>
                            Company or organisation
                            <input
                                value={item.company}
                                maxLength={100}
                                placeholder="e.g. Self-employed"
                                onChange={(e) => update(index, {
                                    company: e.target.value,
                                })}
                            />
                        </label>

                        <label>
                            Start month
                            <select
                                value={item.startMonth}
                                onChange={(e) => update(index, {
                                    startMonth: e.target.value,
                                })}
                            >
                                <option value="">Select month</option>
                                {months.map((month) => (
                                    <option key={month}>{month}</option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Start year
                            <input
                                type="number"
                                min={1900}
                                max={year}
                                value={item.startYear}
                                placeholder="YYYY"
                                onChange={(e) => update(index, {
                                    startYear: e.target.value,
                                })}
                            />
                        </label>
                    </div>

                    <label className="nova-experience-current">
                        <input
                            type="checkbox"
                            checked={item.stillWorking}
                            onChange={(e) => update(index, {
                                stillWorking: e.target.checked,
                            })}
                        />
                        I currently work in this role
                    </label>

                    {!item.stillWorking && (
                        <div className="nova-experience-grid">
                            <label>
                                End month
                                <select
                                    value={item.endMonth}
                                    onChange={(e) => update(index, {
                                        endMonth: e.target.value,
                                    })}
                                >
                                    <option value="">Select month</option>
                                    {months.map((month) => (
                                        <option key={month}>{month}</option>
                                    ))}
                                </select>
                            </label>

                            <label>
                                End year
                                <input
                                    type="number"
                                    min={1900}
                                    max={year}
                                    value={item.endYear}
                                    placeholder="YYYY"
                                    onChange={(e) => update(index, {
                                        endYear: e.target.value,
                                    })}
                                />
                            </label>
                        </div>
                    )}

                    <label className="nova-experience-description">
                        Responsibilities and achievements
                        <textarea
                            rows={5}
                            maxLength={5000}
                            value={item.jobDescription}
                            placeholder="Describe your responsibilities, contributions and achievements."
                            onChange={(e) => update(index, {
                                jobDescription: e.target.value,
                            })}
                        />
                        <small>
                            {item.jobDescription.length}/5000 characters
                        </small>
                    </label>
                </article>
            ))}

            <button
                type="button"
                className="nova-onboarding-outline"
                disabled={items.length >= 50}
                onClick={() => setItems((previous) => [
                    ...previous, blank(),
                ])}
            >
                <Plus size={17}/>
                Add work experience
            </button>
        </section>
    );
}
