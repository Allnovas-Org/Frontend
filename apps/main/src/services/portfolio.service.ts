import { api } from "../lib/axios";

export interface PortfolioProject {
  id: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  skills: string[];
  link: string;
  image_one_title: string;
  image_two_title: string;
  has_image_one: boolean;
  has_image_two: boolean;
  created_at: string;
  updated_at: string;
}

export const getPortfolioProjects = async () =>
  (await api.get<PortfolioProject[]>("/freelance/portfolio/")).data;

export const savePortfolioProject = async (data: FormData, id?: string) =>
  (id
    ? await api.patch<PortfolioProject>(`/freelance/portfolio/${id}/`, data)
    : await api.post<PortfolioProject>("/freelance/portfolio/", data)).data;

export const deletePortfolioProject = async (id: string) =>
  api.delete(`/freelance/portfolio/${id}/`);

export const getPortfolioImage = async (id: string, slot: "one" | "two") =>
  (await api.get<Blob>(`/freelance/portfolio/${id}/images/${slot}/`, { responseType: "blob" })).data;
