import type { Ingredient } from "@culinary/shared";
import type { Pool } from "pg";

export interface IngredientRepository {
  findAll(): Promise<Ingredient[]>;
}

interface IngredientRow {
  id: number;
  name: string;
  category: string | null;
}

const toIngredient = (row: IngredientRow): Ingredient => ({
  id: row.id,
  name: row.name,
  category: row.category,
});

export function createIngredientRepository(pool: Pool): IngredientRepository {
  return {
    async findAll() {
      // LEFT JOIN keeps ingredients without a category (category is then NULL)
      const { rows } = await pool.query<IngredientRow>(
        `SELECT i.id, i.name, c.name AS category
         FROM ingredients i
         LEFT JOIN ingredient_categories c ON c.id = i.category_id
         ORDER BY i.name`,
      );
      return rows.map(toIngredient);
    },
  };
}
