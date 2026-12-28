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
            "Embedded Systems & IoT",
            "ERP & CRM Development",
            "IT Support & Consulting",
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
            "Product Design",
            "Presentation Design",
            "Illustration & Digital Art",
            "Packaging Design",
            "Print & Editorial Design",
            "Social Media Design",
            "3D Design",
            "Creative Direction",
            "Fashion Design",
            "Game Art",
            "Typography"
        ]
    },
    {
        "name": "Video, Photography & Audio",
        "subs": [
            "Video Editing",
            "Video Production",
            "Motion Graphics",
            "2D & 3D Animation",
            "Visual Effects",
            "Photography",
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
        "name": "Writing & Content",
        "subs": [
            "Content Writing",
            "Copywriting",
            "Technical Writing",
            "Creative Writing",
            "Editing & Proofreading",
            "Scriptwriting",
            "Grant Writing",
            "Journalism",
            "Ghostwriting",
            "Resume & CV Writing",
            "Content Strategy"
        ]
    },
    {
        "name": "Business & Consulting",
        "subs": [
            "Business Strategy",
            "Management Consulting",
            "Project Management",
            "Product Management",
            "Operations Management",
            "Business Analysis",
            "Market Research",
            "Entrepreneurship Consulting",
            "Monitoring & Evaluation",
            "Procurement & Supply Chain",
            "E-commerce Operations",
            "Partnerships Management"
        ]
    },
    {
        "name": "Finance & Accounting",
        "subs": [
            "Accounting",
            "Bookkeeping",
            "Financial Analysis",
            "Financial Modelling",
            "Investment Research",
            "Risk Management",
            "Financial Systems Consulting",
            "Payroll Accounting"
        ]
    },
    {
        "name": "Admin & Customer Support",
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
    },
    {
        "name": "Engineering & Architecture",
        "subs": [
            "Civil Engineering",
            "Mechanical Engineering",
            "Electrical Engineering",
            "Chemical Engineering",
            "Architecture",
            "Interior Design",
            "CAD & BIM Design",
            "Quantity Surveying",
            "Industrial Design",
            "Construction Management",
            "Robotics",
            "Aerospace Engineering",
            "Environmental Engineering"
        ]
    },
    {
        "name": "Human Resources & Recruitment",
        "subs": [
            "Talent Acquisition",
            "Recruitment",
            "HR Consulting",
            "Employee Relations",
            "People Operations",
            "Learning & Development",
            "Talent Management",
            "Compensation & Benefits",
            "HR Administration"
        ]
    },
    {
        "name": "Education & Training",
        "subs": [
            "Online Tutoring",
            "Instructional Design",
            "Curriculum Development",
            "Course Creation",
            "Professional Training",
            "Career Coaching",
            "Academic Instruction",
            "Educational Technology",
            "Corporate Training"
        ]
    },
    {
        "name": "Legal & Compliance",
        "subs": [
            "Legal Research",
            "Legal Assistance",
            "Regulatory Compliance",
            "Intellectual Property",
            "Data Privacy",
            "Licensing",
            "Legal Operations"
        ]
    },
    {
        "name": "Languages & Translation",
        "subs": [
            "Translation",
            "Interpretation",
            "Localisation",
            "Subtitling & Captioning",
            "Language Teaching",
            "Linguistic Research",
            "Language Editing"
        ]
    },
    {
        "name": "Science & Research",
        "subs": [
            "Scientific Research",
            "Academic Research",
            "Bioinformatics",
            "Biotechnology",
            "Computational Science",
            "Statistics",
            "Environmental Research",
            "Physics Research",
            "Chemistry Research",
            "Research Consulting"
        ]
    },
    {
        "name": "Healthcare & Life Sciences",
        "subs": [
            "Medical Writing",
            "Health Informatics",
            "Healthcare Administration",
            "Clinical Research",
            "Public Health",
            "Medical Coding",
            "Healthcare Consulting"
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
