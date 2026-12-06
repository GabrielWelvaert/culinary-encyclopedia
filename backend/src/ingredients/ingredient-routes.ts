import { getPool } from "../shared/database";
import { json, type Routes } from "../shared/http";
import { createIngredientRepository } from "./ingredient-repository";
import { createIngredientService } from "./ingredient-service";

const service = () => createIngredientService(createIngredientRepository(getPool()));

/** HTTP <-> service translation for ingredients. */
export const ingredientRoutes: Routes = {
  "GET /ingredients": async () => json(200, await service().listIngredients()),
};
