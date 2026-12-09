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
      const { relatedIngredientIds, cuisineId } = filter;
      // duplicates would break the "matched every selected ingredient" count
      const ingredientIds = [...new Set(filter.ingredientIds)];

      const { rows } = await pool.query<RecipeInstance>(
        `WITH wanted AS (
           -- each selected ingredient, paired with every ingredient that satisfies it:
           -- itself, plus its category-mates when it's marked related
           SELECT s.id AS selected_id, i.id AS ingredient_id
           FROM ingredients s
           JOIN ingredients i
             ON i.id = s.id
             OR (s.id = ANY($2::int[]) AND i.category_id = s.category_id)
           WHERE s.id = ANY($1::int[])
         )
         SELECT ri.id, ri.name, r.id AS "recipeId", r.name AS "recipeName"
         FROM recipe_instances ri
         JOIN recipes r ON r.id = ri.recipe_id
         WHERE ($3::int IS NULL OR ri.cuisine_id = $3)
           AND (
             cardinality($1::int[]) = 0
             OR ri.id IN (
               -- instances that satisfy every selected ingredient
               SELECT rii.recipe_instance_id
               FROM recipe_instance_ingredients rii
               JOIN wanted w ON w.ingredient_id = rii.ingredient_id
               GROUP BY rii.recipe_instance_id
               HAVING COUNT(DISTINCT w.selected_id) = cardinality($1::int[])
             )
           )
         ORDER BY r.name, ri.name`,
        [ingredientIds, relatedIngredientIds, cuisineId],
      );
      return rows;
    },
  };
}
