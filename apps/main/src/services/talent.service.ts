import type {
    ProfessionalLinks,
    ProfessionalCertification,
} from "./freelancer-onboarding.service";
import { api } from "../lib/axios";
import type {
  PaginatedResponse,
} from "./messaging.service";
import type { PortfolioProject } from "./portfolio.service";

export interface Talent {
  id: string;
  full_name: string;
  profile_picture: string | null;
  country: string | null;
  title: string;
  skills: string[];
  years_of_experience: number;
  specialization: string[];
  professional_categories?: { id: number; name: string; slug: string }[];
  professional_subcategories?: { id: number; category: number; name: string; slug: string }[];
  shbio: string | null;
  bio: string | null;
  hourly_rate: string | null;
  currency: string | null;
  is_saved: boolean;
}

export interface TalentDetail extends Talent {
  professional_links?: ProfessionalLinks;
  professional_certifications?: ProfessionalCertification[];

  cover_photo?: string | null;
  tools: { name?: string; proficiency_level?: string }[];
  languages: { language?: string; proficiency_level?: string }[];
  education: { name: string; degree: string; cs: boolean; start_date: string; end_date: string }[];
  work_experience: { jobTitle?: string; company?: string; jobDescription?: string; startMonth?: string; startYear?: string; endMonth?: string; endYear?: string; stillWorking?: boolean }[];
  portfolio: PortfolioProject[];
  published_services: { id: string; title: string; category: string; summary: string }[];
  reviews: { id: string; rating: number; comment: string; created_at: string }[];
}

export const listTalents = async (
  search = "",
  page = 1,
  category?: number,
  subcategory?: number,
): Promise<PaginatedResponse<Talent>> => {
  const response = await api.get<
    PaginatedResponse<Talent>
  >("/freelance/talents/", {
    params: {
      search: search.trim() || undefined,
      page,
      ...(category ? { professional_category: category } : {}),
      ...(subcategory ? { professional_subcategory: subcategory } : {}),
    },
  });

  return response.data;
};

export const getTalent = async (
  id: string,
): Promise<TalentDetail> => {
  const response = await api.get<TalentDetail>(
    `/freelance/talents/${encodeURIComponent(id)}/`,
  );

  return response.data;
};

export const getTalentPortfolioImage = async (talentId: string, projectId: string, slot: "one" | "two") =>
  (await api.get<Blob>(`/freelance/talents/${encodeURIComponent(talentId)}/portfolio/${encodeURIComponent(projectId)}/images/${slot}/`, { responseType: "blob" })).data;

export const listSavedTalents = async (search = "", page = 1, category = "", relevance: string[] = [], classifications?: { category?: number; subcategories?: number[] }) => {
  const params = new URLSearchParams({ page: String(page) });
  if (search.trim()) params.set("search", search.trim());
  if (category) params.set("category", category);
  relevance.forEach((value) => params.append("relevance", value));
  if (classifications?.category) params.set("professional_category", String(classifications.category));
  classifications?.subcategories?.forEach((value) => params.append("professional_subcategory", String(value)));
  return (await api.get<PaginatedResponse<Talent>>("/freelance/saved-talents/", { params })).data;
};

export const setTalentSaved = async (id: string, saved: boolean) => {
  const endpoint = `/freelance/talents/${encodeURIComponent(id)}/saved/`;
  if (saved) await api.post(endpoint);
  else await api.delete(endpoint);
};

export const talentRate = (talent: Talent): number | null => {
  if (talent.hourly_rate == null || !talent.hourly_rate.trim() || !talent.currency) return null;
  const rate = Number(talent.hourly_rate);
  return Number.isFinite(rate) && rate >= 0 ? rate : null;
};

export const talentForOverlay = (talent: Talent) => ({
  id: talent.id, name: talent.full_name, title: talent.title,
  profileImage: talent.profile_picture || "", currency: talent.currency,
  yearsOfExperience: talent.years_of_experience, skills: talent.skills,
  location: talent.country || "Not specified", hourlyRate: talentRate(talent) ?? Number.NaN,
  about: talent.bio || talent.shbio || "No biography provided.",
  rating: Number.NaN, jobCount: Number.NaN, jobsCompleted: Number.NaN,
  totalEarnings: Number.NaN, totalHours: Number.NaN, responseTime: "Not available",
  certifications: [], isAvailable: false,
});
