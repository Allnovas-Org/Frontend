import { AllnovaMinimalArrow as ArrowRight } from "../../../../../shared/ui/AllnovaArrows";
import React from "react";
import { CheckCircle2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import {
    getFreelancerProfileStrength,
} from "../../services/freelancer-onboarding.service";

interface Props {
    userId: string;
    onImprove: (section: string) => void;
}

export default function ProfileStrength({
    userId,
    onImprove,
}: Props) {
    const query = useQuery({
        queryKey: ["profile-strength", userId],
        queryFn: getFreelancerProfileStrength,
        staleTime: 0,
        refetchOnWindowFocus: true,
        retry: false,
    });

    if (query.isPending) {
        return <section className="nova-strength">
            <h3>Profile strength</h3>
            <p>Checking your saved information...</p>
        </section>;
    }

    if (query.isError || !query.data) {
        return <section className="nova-strength">
            <h3>Profile strength</h3>
            <p>Could not calculate profile strength.</p>
            <button onClick={() => void query.refetch()}>
                Try again
            </button>
        </section>;
    }

    const data = query.data;
    const score = Math.max(0, Math.min(100, data.score));

    const missing = data.sections
        .filter((section) => !section.completed)
        .sort((a, b) => b.weight - a.weight);

    return (
        <section className="nova-strength">
            <h3>Profile strength</h3>

            <div className="nova-strength-meter">
                <svg viewBox="0 0 100 100" aria-hidden="true">
                    <circle
                        cx="50" cy="50" r="40"
                        fill="none"
                        stroke="#eee7f2"
                        strokeWidth="8"
                    />
                    <circle
                        cx="50" cy="50" r="40"
                        fill="none"
                        stroke="#650b83"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={`${score * 2.51327} 251.327`}
                        transform="rotate(-90 50 50)"
                    />
                </svg>
                <strong>{score}%</strong>
            </div>

            <h4>
                {score === 100
                    ? "Your profile is complete"
                    : "Make your profile stronger"}
            </h4>

            <p>
                Based on your saved professional information.
                Optional sections do not prevent onboarding completion.
            </p>

            {missing.length > 0 ? (
                <div className="nova-strength-tasks">
                    {missing.slice(0, 4).map((item) => (
                        <button
                            type="button"
                            key={item.key}
                            onClick={() => onImprove(item.key)}
                        >
                            <span>{item.label}</span>
                            <small>+{item.weight}%</small>
                            <ArrowRight size={13}/>
                        </button>
                    ))}
                </div>
            ) : (
                <div className="nova-strength-complete">
                    <CheckCircle2 size={17}/>
                    All profile sections completed
                </div>
            )}
        </section>
    );
}
