import type { Cuisine } from "@culinary/shared";
import type { Pool } from "pg";

export interface CuisineRepository {
  findAll(): Promise<Cuisine[]>;
}

interface CuisineRow {
  id: number;
  name: string;
}

const toCuisine = (row: CuisineRow): Cuisine => ({
  id: row.id,
  name: row.name,
});

export function createCuisineRepository(pool: Pool): CuisineRepository {
  return {
    async findAll() {
      const { rows } = await pool.query<CuisineRow>(
        "SELECT id, name FROM cuisines ORDER BY name",
      );
      return rows.map(toCuisine);
    },
  };
}
