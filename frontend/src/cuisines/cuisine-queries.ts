import { queryOptions } from "@tanstack/react-query";
import type { Cuisine } from "@culinary/shared";
import { getJson } from "../api/http";

export const cuisineQueries = {
  list: () =>
    queryOptions({
      queryKey: ["cuisines"],
      queryFn: ({ signal }) => getJson<Cuisine[]>("/cuisines", signal),
    }),
};
