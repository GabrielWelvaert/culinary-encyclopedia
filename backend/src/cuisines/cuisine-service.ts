import type { Cuisine } from "@culinary/shared";
import type { CuisineRepository } from "./cuisine-repository";

export interface CuisineService {
  listCuisines(): Promise<Cuisine[]>;
}

/** Business logic lives here. No HTTP, no SQL. The repository is injected so tests can fake it. */
export function createCuisineService(repo: CuisineRepository): CuisineService {
  return {
    listCuisines: () => repo.findAll(),
  };
}
