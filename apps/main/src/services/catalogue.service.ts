import { api } from "../lib/axios";

export interface CatalogueTier {
  tier: string;
  price: string;
  deliveryTime: string;
  features: string[];
}

export interface CatalogueService {
  id: string;
  title: string;
  category: string;
  professional_category?: number | null;
  professional_subcategory?: number | null;
  summary: string;
  pricing: CatalogueTier[];
  description: string;
  faqs: { q: string; a: string }[];
  requirements: {
    general: string;
    specific: { label: string; required: boolean }[];
    files: boolean[];
    additional: string;
  };
  process: string;
  published: boolean;
  image_ids: string[];
  seller_name: string;
  created_at: string;
  updated_at: string;
}

export interface SavedCatalogueService extends CatalogueService {
  uploaded_image_ids: string[];
}

export const getCatalogue = async () =>
  (await api.get<CatalogueService[]>("/freelance/catalogue/")).data;

export const saveCatalogue = async (data: FormData, id?: string) =>
  (id ? await api.patch<SavedCatalogueService>(`/freelance/catalogue/${id}/`, data)
    : await api.post<SavedCatalogueService>("/freelance/catalogue/", data)).data;

export const setCataloguePublished = async (id: string, published: boolean) =>
  (await api.post<CatalogueService>(`/freelance/catalogue/${id}/${published ? "publish" : "unpublish"}/`)).data;

export const deleteCatalogue = async (id: string) => api.delete(`/freelance/catalogue/${id}/`);

export const getCatalogueImage = async (id: string, imageId: string) =>
  (await api.get<Blob>(`/freelance/catalogue/${id}/images/${imageId}/`, { responseType: "blob" })).data;
