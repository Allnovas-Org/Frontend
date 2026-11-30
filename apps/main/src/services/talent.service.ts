import { api } from "../lib/axios";
import type {
  PaginatedResponse,
} from "./messaging.service";

export interface Talent {
  id: string;
  full_name: string;
  profile_picture: string | null;
  country: string | null;
  title: string;
  skills: string[];
  years_of_experience: number;
  specialization: string[];
  shbio: string | null;
  bio: string | null;
  hourly_rate: string | null;
  currency: string | null;
}

export const listTalents = async (
  search = "",
  page = 1,
): Promise<PaginatedResponse<Talent>> => {
  const response = await api.get<
    PaginatedResponse<Talent>
  >("/freelance/talents/", {
    params: {
      search: search.trim() || undefined,
      page,
    },
  });

  return response.data;
};

export const getTalent = async (
  id: string,
): Promise<Talent> => {
  const response = await api.get<Talent>(
    `/freelance/talents/${encodeURIComponent(id)}/`,
  );

  return response.data;
};