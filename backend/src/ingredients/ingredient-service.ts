import type { Ingredient } from "@culinary/shared";
import type { IngredientRepository } from "./ingredient-repository";

export interface IngredientService {
  listIngredients(): Promise<Ingredient[]>;
}

/** Business logic lives here. No HTTP, no SQL. The repository is injected so tests can fake it. */
export function createIngredientService(repo: IngredientRepository): IngredientService {
  return {
    listIngredients: () => repo.findAll(),
  };
}
