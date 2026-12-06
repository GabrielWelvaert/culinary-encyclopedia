import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from "@headlessui/react";
import type { Ingredient } from "@culinary/shared";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ingredientQueries } from "../ingredients/ingredient-queries";

interface IngredientPickerProps {
  /** Ingredient ids from the URL, as strings. */
  initialIds: string[];
  /** Ids of selected ingredients searched by their whole category (?related=<id>), as strings. */
  initialRelatedIds: string[];
}

// Searchable multi-select. Typing filters the cached ingredient list in the browser (no requests).
// Selections show as removable chips and are submitted by the parent <Form> through hidden
// inputs as ?ingredient=<id>&ingredient=<id>. A chip for an ingredient with a category has a
// toggle that adds ?related=<id>: match any ingredient in that category, not just this one.
export function IngredientPicker({ initialIds, initialRelatedIds }: IngredientPickerProps) {
  const { data: ingredients, error } = useQuery(ingredientQueries.list());
  const [selectedIds, setSelectedIds] = useState(initialIds.map(Number));
  // may hold ids that are no longer selected; only chips that exist submit `related`
  const [relatedIds, setRelatedIds] = useState(initialRelatedIds.map(Number));
  const [query, setQuery] = useState("");

  function toggleRelated(id: number) {
    setRelatedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  const byId = new Map(ingredients?.map((i) => [i.id, i]));
  // in selection order, so chips appear in the order they were picked
  const selected = selectedIds.flatMap((id) => byId.get(id) ?? []);
  const matches =
    ingredients?.filter((i) => i.name.toLowerCase().includes(query.trim().toLowerCase())) ?? [];

  function handleChange(next: Ingredient[]) {
    setSelectedIds(next.map((i) => i.id));
    setQuery(""); // the input text is cleared after a pick, so reset the filter to match
  }

  return (
    <div className="flex flex-col gap-2">
      <Combobox
        multiple
        value={selected}
        onChange={handleChange}
        onClose={() => setQuery("")}
        by="id" // compare options by id, not object identity
        immediate // open the list on focus
      >
        <div className="relative">
          <ComboboxInput
            aria-label="Add ingredient"
            placeholder="Add an ingredient"
            // Headless UI clears the text itself after each pick and on close (multiple mode)
            onChange={(e) => setQuery(e.target.value)}
            className="min-h-11 w-full border border-border bg-bg pr-10 pl-3"
          />
          <ComboboxButton
            aria-label="Show ingredients"
            className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-muted"
          >
            ▾
          </ComboboxButton>
        </div>

        {/* anchored below the input, same width (--input-width is set by Headless UI) */}
        <ComboboxOptions
          anchor="bottom start"
          className="z-50 max-h-60 w-(--input-width) border border-border bg-bg [--anchor-gap:4px] empty:invisible"
        >
          {matches.map((ingredient) => (
            // clicking a selected option deselects it (multiple mode)
            <ComboboxOption
              key={ingredient.id}
              value={ingredient}
              className="group flex cursor-pointer items-center justify-between px-3 py-2 data-focus:bg-border"
            >
              {ingredient.name}
              <span aria-hidden="true" className="invisible group-data-selected:visible">
                ✓
              </span>
            </ComboboxOption>
          ))}
          {query !== "" && matches.length === 0 && (
            <p className="px-3 py-2 text-muted">No matching ingredients</p>
          )}
        </ComboboxOptions>
      </Combobox>

      {error && <p>Could not load ingredients: {error.message}</p>}

      {selectedIds.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {selectedIds.map((id) => {
            const ingredient = byId.get(id);
            const name = ingredient?.name ?? "…";
            const isRelated = relatedIds.includes(id);

            return (
              <li key={id} className="flex min-h-9 items-center border border-border">
                {/* from selectedIds, not the loaded list, so the URL survives a submit before load */}
                <input type="hidden" name="ingredient" value={id} />

                <span className="px-3">{name}</span>

                {ingredient?.category && (
                  <label className="flex min-h-9 cursor-pointer items-center gap-2 border-l border-border px-3 text-muted">
                    {/* checked boxes submit as ?related=<id> */}
                    <input
                      type="checkbox"
                      name="related"
                      value={id}
                      checked={isRelated}
                      onChange={() => toggleRelated(id)}
                    />
                    Include any categorical matches: {ingredient.category}
                  </label>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedIds((ids) => ids.filter((x) => x !== id))}
                  aria-label={`Remove ${name}`}
                  className="flex min-h-9 cursor-pointer items-center border-l border-border px-3 transition-opacity duration-200 hover:opacity-60"
                >
                  <span aria-hidden="true">x</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
