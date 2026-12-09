// API contract shared by frontend and backend.
// Types only: consumers use `import type`, so nothing here exists at runtime
// and no build step is needed. Adding runtime code (e.g. validation schemas)
// would require bundling this package into the Lambda and the frontend.

export interface Recipe {
  id: number;
  name: string;
}

export interface Ingredient {
  id: number;
  name: string;
  /** Category name (e.g. "Fish"); null if the ingredient has none and can't be searched by category. */
  category: string | null;
}

export interface Cuisine {
  id: number;
  name: string;
}

export interface RecipeInstance {
  id: number;
  name: string;       // "Oven"
  recipeId: number;
  recipeName: string; // "Beef Stew"
}