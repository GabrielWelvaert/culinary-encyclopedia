import { useQuery } from "@tanstack/react-query";
import { Form, Link, useSearchParams } from "react-router";
import { cuisineQueries } from "../cuisines/cuisine-queries";
import { IngredientPicker } from "./IngredientPicker";
import { recipeQueries } from "./recipe-queries";

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const transitive = searchParams.has("transitive");
  const selectedIngredients = searchParams.getAll("ingredient"); // ids, as strings
  const selectedCuisines = searchParams.getAll("cuisine"); // ids, as strings
  const hasAdvanced = transitive || selectedIngredients.length > 0 || selectedCuisines.length > 0;

  const cuisines = useQuery(cuisineQueries.list());

  // only search when there is something to search by; transitive alone is not a criterion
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

          <fieldset className="mt-3 flex flex-col gap-2">
            <legend className="mb-2 font-semibold">Ingredients</legend>

            <IngredientPicker initialIds={selectedIngredients} />

            <label className="flex items-center gap-2">
              <input type="checkbox" name="transitive" value="1" defaultChecked={transitive} />
              Include related ingredients (e.g. "fish" matches salmon)
            </label>
          </fieldset>

          <fieldset className="mt-4 flex flex-col gap-2">
            <legend className="mb-2 font-semibold">Cuisines</legend>

            {cuisines.isPending && <p className="text-muted">Loading cuisines…</p>}
            {cuisines.error && <p>Could not load cuisines: {cuisines.error.message}</p>}

            {cuisines.data && (
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {cuisines.data.map((cuisine) => (
                  <label key={cuisine.id} className="flex items-center gap-2">
                    {/* checked boxes submit as repeated params: ?cuisine=1&cuisine=3 */}
                    <input
                      type="checkbox"
                      name="cuisine"
                      value={cuisine.id}
                      defaultChecked={selectedCuisines.includes(String(cuisine.id))}
                    />
                    {cuisine.name}
                  </label>
                ))}
              </div>
            )}
          </fieldset>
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
