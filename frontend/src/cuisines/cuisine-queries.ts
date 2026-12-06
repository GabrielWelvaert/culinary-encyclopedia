import { queryOptions } from "@tanstack/react-query";
import type { Cuisine } from "@culinary/shared";
import { getJson } from "../api/http";

export const cuisineQueries = {
  list: () =>
    queryOptions({
      queryKey: ["cuisines"],
      queryFn: ({ signal }) => getJson<Cuisine[]>("/cuisines", signal),
      // cuisines rarely change: fetch once per page load, no refetch on mount or window focus.
      // When cuisines can be edited in the app, invalidate this query after a change.
      staleTime: Infinity,
    }),
};
