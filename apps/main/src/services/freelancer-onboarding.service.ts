import { api } from "../lib/axios";
import type { WorkExperience } from "../types";

const endpoint = "/freelance/signin-flow";

export const getFreelancerWorkExperience = async () =>
	(await api.get<{ work: WorkExperience[] }>(`${endpoint}/work-experience/`)).data;

export const saveFreelancerWorkExperience = async (work: WorkExperience[]) =>
	(await api.put<{ work: WorkExperience[] }>(`${endpoint}/work-experience/`, { work })).data;

export interface FreelancerProfileInfo {
	title: string | null;
	shbio: string | null;
	bio: string | null;
	onboarding_step: number;
	profile_completed: boolean;
}

export interface FreelancerSkills {
	skills: string[];
	years_of_experience: number;
	specialization: string[];
}

export interface FreelancerClassifications {
	categories: number[];
	subcategories: number[];
}

export const getFreelancerClassifications = async () =>
	(await api.get<FreelancerClassifications>(`${endpoint}/professional-classifications/`)).data;

export const saveFreelancerClassifications = async (value: FreelancerClassifications) =>
	(await api.put<FreelancerClassifications>(`${endpoint}/professional-classifications/`, value)).data;

export interface FreelancerTool {
	name: string;
	proficiency_level: string;
}

export interface FreelancerLanguage {
	language: string;
	proficiency_level: string;
}

export interface FreelancerEducation {
	id: number;
	name: string;
	degree: string;
	cs: boolean;
	start_date: string;
	end_date: string;
	has_certificate: boolean;
}

export interface FreelancerVerification {
	phone: string;
	has_profile_photo: boolean;
	has_government_id: boolean;
	has_address_document: boolean;
	identity_verification_status: "not_verified" | "pending" | "verified" | "rejected";
}

export const getFreelancerProfileInfo = async () =>
	(await api.get<FreelancerProfileInfo>(`${endpoint}/profile-info/`)).data;

export const saveFreelancerProfileInfo = async (
	payload: Partial<Pick<FreelancerProfileInfo, "title" | "shbio" | "bio">>,
) => (await api.patch<FreelancerProfileInfo>(`${endpoint}/profile-info/`, payload)).data;

export const getOnboardingProgress = async () =>
	(await api.get<{ step: number; profile_completed: boolean }>(
		`${endpoint}/onboarding-progress/`,
	)).data;

export const saveOnboardingProgress = async (step: number) =>
	(await api.patch<{ step: number; profile_completed: boolean }>(
		`${endpoint}/onboarding-progress/`,
		{ step },
	)).data;

export const completeFreelancerProfile = async () =>
	(await api.post<{ profile_completed: boolean; onboarding_step: number }>(
		`${endpoint}/complete/`,
	)).data;

export const getFreelancerSkills = async () =>
	(await api.get<FreelancerSkills>(`${endpoint}/skills/`)).data;

export const saveFreelancerSkills = async (payload: FreelancerSkills) =>
	(await api.post(`${endpoint}/skills/`, payload)).data;

export const updateFreelancerSkills = async (payload: Partial<FreelancerSkills>) =>
	(await api.patch(`${endpoint}/skills/`, payload)).data;

export const getFreelancerTools = async () =>
	(await api.get<{ tools: FreelancerTool[] }>(`${endpoint}/tool/`)).data;

export const saveFreelancerTools = async (tools: FreelancerTool[]) =>
	(await api.post(`${endpoint}/tool/`, { tools })).data;

export const getFreelancerEducation = async () =>
	(await api.get<FreelancerEducation[]>(`${endpoint}/education/`)).data;

export const saveFreelancerEducation = async (payload: FormData) =>
	(await api.post(`${endpoint}/education/`, payload)).data;

export const updateFreelancerEducation = async (
	id: number,
	payload: FormData,
) => (await api.patch(`${endpoint}/education/${id}/`, payload)).data;

export const deleteFreelancerEducation = async (id: number) =>
	(await api.delete(`${endpoint}/education/${id}/`)).data;

export const getFreelancerLanguages = async () =>
	(await api.get<{ languages: FreelancerLanguage[] }>(`${endpoint}/language/`)).data;

export const saveFreelancerLanguages = async (languages: FreelancerLanguage[]) =>
	(await api.post(`${endpoint}/language/`, { languages })).data;

export const getFreelancerRate = async () =>
	(await api.get<{
		rate: string | null;
		currency: string | null;
		availability: string;
		response_time: string;
	}>(
		`${endpoint}/payment/`,
	)).data;

export const saveFreelancerRate = async (
	rate: string,
	currency: string,
	availability: string,
	response_time: string,
) =>
	(await api.post(`${endpoint}/payment/`, {
		rate,
		currency,
		availability,
		response_time,
	})).data;

export const getFreelancerVerification = async () =>
	(await api.get<FreelancerVerification>(`${endpoint}/verification/`)).data;

export const getFreelancerPhoto = async (): Promise<Blob | null> => {
	try {
		return (await api.get<Blob>("/freelance/profile-photo/", { responseType: "blob" })).data;
	} catch (error) {
		if (error && typeof error === "object" && "status" in error && error.status === 404) return null;
		throw error;
	}
};

export const saveFreelancerVerification = async (payload: FormData) =>
	(await api.post<FreelancerVerification>(
		`${endpoint}/verification/`,
		payload,
	)).data;

export interface FreelancerProfileStrength {
    score: number;
    maximum: number;
    profile_completed: boolean;
    sections: {
        key: string;
        label: string;
        weight: number;
        completed: boolean;
    }[];
    recommendations: string[];
}

export const getFreelancerProfileStrength = async () =>
    (await api.get<FreelancerProfileStrength>(
        `${endpoint}/profile-strength/`
    )).data;

export interface ProfessionalLinks {
    website?: string;
    linkedin?: string;
    github?: string;
    portfolio?: string;
}

export interface ProfessionalCertification {
    title: string;
    issuer: string;
    issued_on: string;
    expires_on?: string | null;
    credential_url?: string;
}

export interface ProfessionalCredentials {
    links: ProfessionalLinks;
    certifications: ProfessionalCertification[];
}

export const getProfessionalCredentials = async () =>
    (await api.get<ProfessionalCredentials>(
        `${endpoint}/professional-credentials/`
    )).data;

export const saveProfessionalCredentials = async (
    payload: Partial<ProfessionalCredentials>
) => (await api.patch<ProfessionalCredentials>(
    `${endpoint}/professional-credentials/`,
    payload
)).data;
