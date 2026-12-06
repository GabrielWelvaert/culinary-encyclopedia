import { cuisineRoutes } from "./cuisines/cuisine-routes";
import { ingredientRoutes } from "./ingredients/ingredient-routes";
import { recipeRoutes } from "./recipes/recipe-routes";
import { json, type HttpEvent, type HttpResult, type Routes } from "./shared/http";

// entry point into backend, which is a single lambda function
// dispatches to the appropriate route handler based on passed URL and HTTP method

// Every module's routes, keyed by API Gateway route key ("GET /recipes/{id}").
// New routes also need an event in infrastructure/template.yaml.
const routes: Routes = {
  ...recipeRoutes,
  ...ingredientRoutes,
  ...cuisineRoutes,
};

/** The single Lambda entry point for the whole API. */
export async function handler(event: HttpEvent): Promise<HttpResult> {
  const route = routes[event.routeKey];
  return route ? route(event) : json(404, { message: "Not found" });
}
