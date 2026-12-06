import { queryOptions } from "@tanstack/react-query";
import type { Ingredient } from "@culinary/shared";
import { getJson } from "../api/http";

export const ingredientQueries = {
  list: () =>
    queryOptions({
      queryKey: ["ingredients"],
      queryFn: ({ signal }) => getJson<Ingredient[]>("/ingredients", signal),
    }),
};
