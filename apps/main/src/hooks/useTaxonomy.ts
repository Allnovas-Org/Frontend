import { useQuery } from "@tanstack/react-query";
import { getTaxonomy } from "../services/taxonomy.service";

export const useTaxonomy = () => useQuery({
  queryKey: ["professional-taxonomy"],
  queryFn: getTaxonomy,
  staleTime: 5 * 60 * 1000,
  retry: false,
});
