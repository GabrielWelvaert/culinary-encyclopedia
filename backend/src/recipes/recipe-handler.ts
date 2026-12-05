import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyStructuredResultV2,
} from "aws-lambda";
import { getPool } from "../shared/database";
import { createRecipeRepository } from "./recipe-repository";
import { createRecipeService } from "./recipe-service";

const json = (statusCode: number, body: unknown): APIGatewayProxyStructuredResultV2 => ({
  statusCode,
  headers: { "content-type": "application/json" },
  body: JSON.stringify(body),
});

/** Lambda entry point: translate HTTP <-> service calls. */
export async function handler(
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyStructuredResultV2> {
  // recipe service is created on each request. might change that later if it becomes a performance problem, but for now it's simple and works.
  const service = createRecipeService(createRecipeRepository(getPool()));

  // GET parameter information used to determine which service method to call
  switch (event.routeKey) {
    case "GET /recipes":
      return json(200, await service.listRecipes());

    case "GET /recipes/{id}": {
      const id = Number(event.pathParameters?.id);
      if (!Number.isInteger(id)) return json(400, { message: "id must be an integer" });
      const recipe = await service.getRecipe(id);
      return recipe ? json(200, recipe) : json(404, { message: "Recipe not found" });
    }

    default:
      return json(404, { message: "Not found" });
  }
}
