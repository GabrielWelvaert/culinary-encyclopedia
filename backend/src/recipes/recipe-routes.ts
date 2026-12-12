import { getPool } from "../shared/database";
import { json, type Routes } from "../shared/http";
import { createRecipeRepository } from "./recipe-repository";
import { createRecipeService } from "./recipe-service";

// created per request; cheap, and the pool behind it is reused across invocations
const service = () => createRecipeService(createRecipeRepository(getPool()));

/** HTTP <-> service translation for recipes. */
export const recipeRoutes: Routes = {
  "GET /recipes": async () => json(200, await service().listRecipes()),

  // event is the payload that is being sent to the lambda
  "GET /recipes/{id}": async (event) => {
    const id = Number(event.pathParameters?.id);
    if (!Number.isInteger(id)) return json(400, { message: "id must be an integer" });
    const recipe = await service().getRecipe(id);
    return recipe ? json(200, recipe) : json(404, { message: "Recipe not found" });
  },

  "GET /recipe-instances": async (event) => {
    // event.rawQueryString is "ingredient=3&ingredient=7&cuisine=1"
    const params = new URLSearchParams(event.rawQueryString);

    // read the filters

    // selected ingredients that the user wants to search on
    const ingredientIds = params.getAll("ingredient").map(Number);        // [3, 7]

    // selected ingredients that should include related ingredients (categorical matching) - this is a subset of ingredients Ids
    const relatedIngredientIds = params.getAll("related").map(Number);    // [3]

    const cuisineId = params.has("cuisine") ? Number(params.get("cuisine")) : null; // 1

    // reject non-numbers, same as GET /recipes/{id}
    const allIds = [...ingredientIds, ...relatedIngredientIds];
    if (cuisineId !== null) allIds.push(cuisineId);
    if (!allIds.every(Number.isInteger)) {
      return json(400, { message: "ids must be integers" });
    }

    // hand the filters to the service
    const instances = await service().searchRecipeInstances({ ingredientIds, relatedIngredientIds, cuisineId });
    return json(200, instances);
  },
};
