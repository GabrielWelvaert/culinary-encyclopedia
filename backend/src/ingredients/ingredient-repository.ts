import type { Ingredient } from "@culinary/shared";
import type { Pool } from "pg";

export interface IngredientRepository {
  findAll(): Promise<Ingredient[]>;
}

interface IngredientRow {
  id: number;
  name: string;
}

const toIngredient = (row: IngredientRow): Ingredient => ({
  id: row.id,
  name: row.name,
});

export function createIngredientRepository(pool: Pool): IngredientRepository {
  return {
    async findAll() {
      const { rows } = await pool.query<IngredientRow>(
        "SELECT id, name FROM ingredients ORDER BY name",
      );
      return rows.map(toIngredient);
    },
  };
}
