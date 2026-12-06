import { queryOptions } from "@tanstack/react-query";
import type { Ingredient } from "@culinary/shared";
import { getJson } from "../api/http";

export const ingredientQueries = {
  list: () =>
    queryOptions({
      queryKey: ["ingredients"],
      queryFn: ({ signal }) => getJson<Ingredient[]>("/ingredients", signal),
      // ingredients rarely change: fetch once per page load, no refetch on mount or window focus.
      // When ingredients can be edited in the app, invalidate this query after a change.
      staleTime: Infinity,
    }),
};
