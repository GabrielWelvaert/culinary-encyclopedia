import { useQuery } from "@tanstack/react-query";
import { Form, Link, useSearchParams } from "react-router";
import { CuisinePicker } from "./CuisinePicker";
import { IngredientPicker } from "./IngredientPicker";
import { recipeQueries } from "./recipe-queries";

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const selectedIngredients = searchParams.getAll("ingredient"); // ids, as strings
  const relatedIngredients = searchParams.getAll("related"); // subset of selectedIngredients
  const selectedCuisine = searchParams.get("cuisine"); // id as a string, or null
  const hasAdvanced = selectedIngredients.length > 0 || selectedCuisine !== null;

  // only search when there is something to search by
  const hasSearched =
    query.trim() !== "" || searchParams.has("ingredient") || searchParams.has("cuisine");

  const { data: recipes, isLoading, error } = useQuery({
    ...recipeQueries.search(searchParams),
    enabled: hasSearched,
  });

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl">Recipes</h1>

      {/* GET form: submitting navigates to /?q=..., so the URL holds the search state.
          key remounts the form when the URL changes (back/forward) so every field
          shows the current values; default* props are only read on mount. */}
      <Form key={searchParams.toString()} method="get" role="search" className="flex flex-col gap-3">
        <div className="flex gap-2">
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search recipe names"
            aria-label="Recipe name"
            className="min-h-11 flex-1 border border-border bg-bg px-3"
          />
          <button
            type="submit"
            className="min-h-11 cursor-pointer border border-border px-4 transition-opacity duration-200 hover:opacity-60"
          >
            Search
          </button>
        </div>

        {/* native disclosure: no state needed; starts open if the URL has advanced params */}
        <details open={hasAdvanced}>
          <summary className="cursor-pointer text-muted select-none">Advanced search</summary>

          {/* panel groups the advanced filters visually, apart from the name search */}
          <div className="mt-3 flex flex-col gap-6 border border-border p-4">
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 font-semibold">Ingredients</legend>

              <IngredientPicker
                initialIds={selectedIngredients}
                initialRelatedIds={relatedIngredients}
              />
            </fieldset>

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 font-semibold">Cuisine</legend>

              <CuisinePicker initialId={selectedCuisine} />
            </fieldset>
          </div>
        </details>
      </Form>

      {isLoading && <p className="text-muted">Loading…</p>}
      {error && <p>Could not load recipes: {error.message}</p>}

      {recipes && recipes.length === 0 && <p className="text-muted">No matching recipes.</p>}

      {recipes && recipes.length > 0 && (
        <ul className="flex flex-col gap-2">
          {recipes.map((recipe) => (
            <li key={recipe.id}>
              <Link
                to={`/recipes/${recipe.id}`}
                className="transition-colors duration-200 hover:text-accent"
              >
                {recipe.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
