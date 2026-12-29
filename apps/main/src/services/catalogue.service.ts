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


export interface ServiceOrder {
  id: string;
  service_id: string | null;
  engagement_id: string | null;
  job_id: string | null;
  engagement_status: string | null;
  buyer_name: string;
  seller_name: string;
  package_snapshot: {
    service_id: string;
    catalogue_version: string;
    currency: string;
    delivery_days: number;
    title: string;
    category: string;
    tier: string;
    price: string;
    deliveryTime: string;
    features: string[];
    description: string;
    requirements: CatalogueService["requirements"];
  };
  brief: string;
  status: "requested" | "declined" | "cancelled" | "converted";
  created_at: string;
  updated_at: string;
}

export interface ServiceOrderRequest {
  request_key: string;
  tier: "Basic" | "Standard" | "Premium";
  expected_price: string;
  expected_updated_at: string;
  brief: string;
}

export const requestServiceOrder = async (
  serviceId: string,
  payload: ServiceOrderRequest,
): Promise<ServiceOrder> =>
  (await api.post<ServiceOrder>(
    `/freelance/catalogue/${encodeURIComponent(serviceId)}/request-order/`,
    payload,
  )).data;

export const getServiceOrders = async (page = 1) =>
  (await api.get<{
    count: number;
    next: string | null;
    previous: string | null;
    results: ServiceOrder[];
  }>("/freelance/catalogue/orders/", {
    params: { page },
  })).data;

export const decideServiceOrder = async (
  orderId: string,
  decision: "accepted" | "declined" | "cancelled",
): Promise<ServiceOrder> =>
  (await api.post<ServiceOrder>(
    `/freelance/catalogue/orders/${encodeURIComponent(orderId)}/decision/`,
    { decision },
  )).data;
