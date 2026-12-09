import { describe, expect, it } from "vitest";
import type { Recipe } from "@culinary/shared";
import type { RecipeRepository } from "./recipe-repository";
import { createRecipeService } from "./recipe-service";

// this file is a unit test (runtime) for the recipe service

// const stew: Recipe = { id: 1, name: "Beef Stew" };

// // fake repository that returns hard-coded values
// const fakeRepo: RecipeRepository = {
//   findAll: async () => [stew],
//   findById: async (id) => (id === stew.id ? stew : undefined),
// };

// // todo update this so the tests are actually doing something useful

// // describe() is a vitest function for grouping related tests together
// describe("recipe service", () => {
//   const service = createRecipeService(fakeRepo);

//   // it() is a vitest function that registers an indivual test case
//   it("lists recipes", async () => {
//     expect(await service.listRecipes()).toEqual([stew]);
//   });

//   it("returns undefined for a missing recipe", async () => {
//     expect(await service.getRecipe(999)).toBeUndefined();
//   });
// });
