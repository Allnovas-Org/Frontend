import { useMemo } from "react";
import { useTaxonomy } from "../hooks/useTaxonomy";

export interface ProfileCompletionSkills {
    name: string;
    subs: string[];
}

// Current production taxonomy, used only when the API
// has not yet returned a result.
export const profileCompletionsSkills: ProfileCompletionSkills[] = [
    {
        "name": "Software & Technology",
        "subs": [
            "Frontend Development",
            "Backend Development",
            "Full Stack Development",
            "Web Development",
            "Mobile App Development",
            "Software Engineering",
            "Game Development",
            "API Development & Integration",
            "DevOps & Cloud Computing",
            "Cybersecurity",
            "Software Testing & QA",
            "Blockchain Development",
            "Embedded Software & IoT Development",
            "ERP & CRM Development",
            "Remote IT Support & Consulting",
            "No-Code Development"
        ]
    },
    {
        "name": "AI, Data & Analytics",
        "subs": [
            "AI Engineering",
            "Machine Learning",
            "Generative AI & LLMs",
            "AI Automation",
            "AI Training & Evaluation",
            "Data Science",
            "Data Analysis",
            "Data Engineering",
            "Business Intelligence",
            "Data Annotation",
            "Database Administration",
            "Computer Vision",
            "MLOps",
            "Natural Language Processing"
        ]
    },
    {
        "name": "Design & Creative",
        "subs": [
            "Graphic Design",
            "UI/UX Design",
            "Brand Identity Design",
            "Digital Product Design",
            "Presentation Design",
            "Illustration & Digital Art",
            "Packaging Design",
            "Print & Editorial Design",
            "Social Media Design",
            "3D Design",
            "Creative Direction",
            "Digital Fashion Design",
            "Game Art",
            "Typography"
        ]
    },
    {
        "name": "Video, Animation & Audio",
        "subs": [
            "Video Editing",
            "Remote Video Production",
            "Motion Graphics",
            "2D & 3D Animation",
            "Visual Effects",
            "Photo Editing",
            "Voice-over",
            "Audio Editing",
            "Music Production",
            "Podcast Production",
            "Sound Design"
        ]
    },
    {
        "name": "Sales & Digital Marketing",
        "subs": [
            "Digital Marketing",
            "Social Media Management",
            "Search Engine Optimisation",
            "Paid Advertising",
            "Email Marketing",
            "Content Marketing",
            "Marketing Strategy",
            "Lead Generation",
            "Sales Development",
            "Business Development",
            "Growth Marketing",
            "E-commerce Marketing",
            "Affiliate Marketing",
            "Public Relations",
            "Account Management"
        ]
    },
    {
        "name": "Writing & Content Creation",
        "subs": [
            "Content Writing",
            "Copywriting",
            "Technical Writing",
            "Creative Writing",
            "Editing & Proofreading",
            "Scriptwriting",
            "Grant Writing",
            "Ghostwriting",
            "Resume & CV Writing",
            "Content Strategy"
        ]
    },
    {
        "name": "Business & Digital Consulting",
        "subs": [
            "Business Strategy",
            "Management Consulting",
            "Project Management",
            "Product Management",
            "Operations Management",
            "Business Analysis",
            "Market Research",
            "Entrepreneurship Consulting",
            "E-commerce Operations",
            "Partnerships Management"
        ]
    },
    {
        "name": "Virtual Assistance & Customer Support",
        "subs": [
            "Virtual Assistance",
            "Executive Assistance",
            "Administrative Support",
            "Customer Service",
            "Customer Success",
            "Data Entry",
            "Research Assistance",
            "Transcription",
            "CRM Administration",
            "Order Management"
        ]
    }
];

export function useProfileCompletionSkills(): ProfileCompletionSkills[] {
    const taxonomy = useTaxonomy();

    return useMemo(() => {
        if (!taxonomy.data) return profileCompletionsSkills;

        return taxonomy.data.map(category => ({
            name: category.name,
            subs: category.subcategories.map(item => item.name),
        }));
    }, [taxonomy.data]);
}
