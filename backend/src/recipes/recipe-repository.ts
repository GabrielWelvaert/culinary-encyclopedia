import type { Recipe, RecipeInstance } from "@culinary/shared";
import type { Pool } from "pg";

export interface InstanceSearchFilters {
  ingredientIds: number[];
  relatedIngredientIds: number[];
  cuisineId: number | null;
}

export interface RecipeRepository {
  findAll(): Promise<Recipe[]>;
  findById(id: number): Promise<Recipe | undefined>;
  searchRecipeInstances(filters: InstanceSearchFilters): Promise<RecipeInstance[]>;
}

export function createRecipeRepository(pool: Pool): RecipeRepository {
  return {
    async findAll() {
      const { rows } = await pool.query<Recipe>("SELECT id, name FROM recipes ORDER BY name");
      return rows;
    },

    async findById(id) {
      const { rows } = await pool.query<Recipe>("SELECT id, name FROM recipes WHERE id = $1", [id]);
      return rows[0];
    },

    async searchRecipeInstances(filter) {
      const { rows } = await pool.query<RecipeInstance>("SELECT id, name FROM recipe_instances");
      return rows;
    },
  };
}
