import { api } from "../lib/axios";

export interface ProfessionalSubcategory {
  id: number;
  category: number;
  name: string;
  slug: string;
  aliases: string[];
  display_order: number;
  active: boolean;
}

export interface ProfessionalCategory {
  id: number;
  name: string;
  slug: string;
  display_order: number;
  active: boolean;
  created_at: string;
  subcategories: ProfessionalSubcategory[];
}

interface TaxonomyPage {
  count: number;
  next: string | null;
  results: ProfessionalCategory[];
}

export const getTaxonomy = async (): Promise<ProfessionalCategory[]> => {
  const categories: ProfessionalCategory[] = [];
  for (let page = 1; page <= 20; page += 1) {
    const { data } = await api.get<TaxonomyPage>("/freelance/taxonomy/", { params: { page, page_size: 100 } });
    if (!data || !Array.isArray(data.results) || !Number.isInteger(data.count) || (data.next !== null && typeof data.next !== "string")) {
      throw new Error("Could not read the professional taxonomy.");
    }
    categories.push(...data.results);
    if (!data.next) return categories;
    if (!data.results.length) throw new Error("The professional taxonomy returned an invalid page.");
  }
  throw new Error("The professional taxonomy exceeds the supported number of pages.");
};
