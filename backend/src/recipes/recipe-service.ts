import type { Recipe, RecipeInstance } from "@culinary/shared";
import type { InstanceSearchFilters, RecipeRepository } from "./recipe-repository";

// describing properties and methods for RecipeService
export interface RecipeService {
  listRecipes(): Promise<Recipe[]>;
  getRecipe(id: number): Promise<Recipe | undefined>;
  searchRecipeInstances(filters: InstanceSearchFilters): Promise<RecipeInstance[]>;
}

/** Business logic lives here. No HTTP, no SQL. The repository is injected so tests can fake it. */
export function createRecipeService(repo: RecipeRepository): RecipeService {
  return {
    listRecipes: () => repo.findAll(),
    getRecipe: (id) => repo.findById(id),
    searchRecipeInstances: (filters) => repo.searchRecipeInstances(filters),
  };
}
