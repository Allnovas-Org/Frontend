import {
  clearAdminSession,
  getAdminSession,
} from "../auth/adminAuth";
import { AdminAuthenticationError } from "./adminDashboardApi";
import { adminApiUrl } from "./adminApiConfig";

export interface Category {
  id: number;
  name: string;
  slug: string;
  display_order: number;
  active: boolean;
}

export interface Specialisation extends Category {
  category: number;
  aliases: string[];
}

interface Page<T> {
  count: number;
  next: string | null;
  results: T[];
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAdminSession()?.accessToken;

  if (!token) {
    clearAdminSession();
    throw new AdminAuthenticationError();
  }

  const response = await fetch(adminApiUrl(path), {
    ...options,
    redirect: "error",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      ...(options.body
        ? { "Content-Type": "application/json" }
        : {}),
    },
  });

  if (response.status === 401) {
    clearAdminSession();
    throw new AdminAuthenticationError();
  }

  if (response.status === 403) {
    throw new Error(
      "You do not have permission to perform this action."
    );
  }

  if (!response.ok) {
    throw new Error(
      `Taxonomy request failed (${response.status}). ` +
      "Check the category name, slug and display order."
    );
  }

  return response.json() as Promise<T>;
}

async function list<T>(
  resource: string,
  category?: string,
): Promise<T[]> {
  const records: T[] = [];

  for (let page = 1; page <= 50; page++) {
    const params = new URLSearchParams({
      page: String(page),
      page_size: "100",
      include_inactive: "true",
    });

    if (category) {
      params.set("category", category);
    }

    const data = await request<Page<T>>(
      `/api/v1/freelance/${resource}/?${params}`
    );

    if (!Array.isArray(data.results)) {
      throw new Error("Invalid taxonomy response.");
    }

    records.push(...data.results);

    if (!data.next) return records;
  }

  throw new Error("Taxonomy pagination limit exceeded.");
}

export const listCategories = () =>
  list<Category>("categories");

export const listSpecialisations = (slug: string) =>
  list<Specialisation>("subcategories", slug);

export function saveCategory(
  data: Partial<Category>,
  slug?: string,
) {
  return request<Category>(
    `/api/v1/freelance/categories/${
      slug ? encodeURIComponent(slug) + "/" : ""
    }?include_inactive=true`,
    {
      method: slug ? "PATCH" : "POST",
      body: JSON.stringify(data),
    },
  );
}

export function saveSpecialisation(
  data: Partial<Specialisation>,
  id?: number,
) {
  return request<Specialisation>(
    `/api/v1/freelance/subcategories/${
      id ? `${id}/` : ""
    }?include_inactive=true`,
    {
      method: id ? "PATCH" : "POST",
      body: JSON.stringify(data),
    },
  );
}
