import { getPool } from "../shared/database";
import { json, type Routes } from "../shared/http";
import { createRecipeRepository } from "./recipe-repository";
import { createRecipeService } from "./recipe-service";

// created per request; cheap, and the pool behind it is reused across invocations
const service = () => createRecipeService(createRecipeRepository(getPool()));

/** HTTP <-> service translation for recipes. */
export const recipeRoutes: Routes = {
  "GET /recipes": async () => json(200, await service().listRecipes()),

  "GET /recipes/{id}": async (event) => {
    const id = Number(event.pathParameters?.id);
    if (!Number.isInteger(id)) return json(400, { message: "id must be an integer" });
    const recipe = await service().getRecipe(id);
    return recipe ? json(200, recipe) : json(404, { message: "Recipe not found" });
  },
};
