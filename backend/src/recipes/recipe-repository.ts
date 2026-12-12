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

      const query = `
    
      -- wanted_ingredients CTE includes information about all acceptable ingredients
      -- ex if searching shallot (no category match) & brisket (category match): 
      --   selected_id | ingredient_id
      --   ------------+--------------
      --   Brisket     | Brisket
      --   Brisket     | Chuck        <- category-match of Brisket
      --   Brisket     | Shank        <- category-match of Brisket
      --   Shallot     | Shallot

      WITH wanted_ingredients AS (
        SELECT s.id AS selected_id, i.id AS ingredient_id
        FROM ingredients s
        JOIN ingredients i
          ON i.id = s.id 
          OR (s.id = ANY($2::int[]) AND i.category_id = s.category_id) -- any ingredient with same category
        WHERE s.id = ANY($1::int[])
      )

      -- select from recipe_instances table (not recipes table)
      SELECT ri.id, ri.name, r.id AS "recipeId", r.name AS "recipeName"
      FROM recipe_instances ri
      JOIN recipes r ON r.id = ri.recipe_id

      -- cuisine filter
      WHERE ($3::int IS NULL OR r.cuisine_id = $3) 

        -- join wanted_ingredients.ingredient_id on recipe_instance_ingredients
        -- grouped by recipe_instance_id to get each recipe_instance with its ingredients in a table
        AND (
          cardinality($1::int[]) = 0 -- if no ingredients were selected
          OR ri.id IN (
            SELECT rii.recipe_instance_id
            FROM recipe_instance_ingredients rii
            JOIN wanted_ingredients w ON w.ingredient_id = rii.ingredient_id
            GROUP BY rii.recipe_instance_id

            -- note on having distinct portion of this query:
            -- confusing, but since the wanted_ingredients CTE has selected column
            -- keep an instance only if it covers every pick (one distinct match per pick is enough)
            -- ex if searching shallot (no category match) & brisket (category match): (cardinality 2)
            --
            --   instance    | selected_ids after join      | DISTINCT | = 2?
            --   ------------+------------------------------+----------+------
            --   Oven        | Brisket, Shallot             | 2        | keep
            --   Crock Pot   | Brisket                      | 1        | drop
            --   Stovetop    | Brisket, Brisket, Brisket    | 1        | drop
            HAVING COUNT(DISTINCT w.selected_id) = cardinality($1::int[])
          )
        )
      ORDER BY r.name, ri.name`;

      const { rows } = await pool.query<RecipeInstance>(query, [ingredientIds, relatedIngredientIds, cuisineId]);
      return rows;
    },
  };
}
