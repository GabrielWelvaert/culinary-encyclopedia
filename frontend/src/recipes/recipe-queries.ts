import { queryOptions } from "@tanstack/react-query";
import type { Recipe, RecipeInstance } from "@culinary/shared";
import { getJson } from "../api/http";

// query files are centralized so tanstack/react-query can cache results

export const recipeQueries = {
  // the page's URL params are forwarded as-is; no params returns every recipe
  search: (params: URLSearchParams) => {
    const qs = params.toString();
    return queryOptions({
      queryKey: ["recipes", "search", qs],
      queryFn: ({ signal }) => getJson<Recipe[]>(qs ? `/recipes?${qs}` : "/recipes", signal),
    });
  },

  instanceSearch: (params: URLSearchParams) => {
    const qs = params.toString();
    return queryOptions({
      queryKey: ["recipe-instances", "search", qs],
      queryFn: ({ signal }) =>
        getJson<RecipeInstance[]>(`/recipe-instances?${qs}`, signal),
    });
},

  detail: (id: number) =>
    queryOptions({
      queryKey: ["recipes", id],
      queryFn: ({ signal }) => getJson<Recipe>(`/recipes/${id}`, signal),
    }),
};
