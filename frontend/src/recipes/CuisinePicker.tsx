import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from "@headlessui/react";
import type { Cuisine } from "@culinary/shared";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { cuisineQueries } from "../cuisines/cuisine-queries";

interface CuisinePickerProps {
  /** Cuisine id from the URL, as a string; null when none is selected. */
  initialId: string | null;
}

const optionClass = "cursor-pointer px-3 py-2 data-focus:bg-border";

// Searchable single-select. Typing filters the cached cuisine list in the browser (no requests).
// The selection is submitted by the parent <Form> through the hidden input as ?cuisine=<id>.
export function CuisinePicker({ initialId }: CuisinePickerProps) {
  const { data: cuisines, error } = useQuery(cuisineQueries.list());
  const [selectedId, setSelectedId] = useState(initialId === null ? null : Number(initialId));
  const [query, setQuery] = useState("");

  const selected = cuisines?.find((c) => c.id === selectedId) ?? null;
  const matches =
    cuisines?.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase())) ?? [];

  return (
    <div>
      <Combobox
        value={selected}
        onChange={(cuisine: Cuisine | null) => setSelectedId(cuisine?.id ?? null)}
        onClose={() => setQuery("")} // closing resets the filter so the input shows the selection again
        by="id" // compare options by id, not object identity
        immediate // open the list on focus
      >
        <div className="relative">
          <ComboboxInput
            aria-label="Cuisine"
            placeholder="Any cuisine"
            displayValue={(cuisine: Cuisine | null) => cuisine?.name ?? ""}
            onChange={(e) => setQuery(e.target.value)}
            className="min-h-11 w-full border border-border bg-bg pr-10 pl-3"
          />
          <ComboboxButton
            aria-label="Show cuisines"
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
          {query === "" && (
            <ComboboxOption value={null} className={`${optionClass} text-muted`}>
              Any cuisine
            </ComboboxOption>
          )}
          {matches.map((cuisine) => (
            <ComboboxOption key={cuisine.id} value={cuisine} className={optionClass}>
              {cuisine.name}
            </ComboboxOption>
          ))}
          {query !== "" && matches.length === 0 && (
            <p className="px-3 py-2 text-muted">No matching cuisines</p>
          )}
        </ComboboxOptions>
      </Combobox>

      {selected && <input type="hidden" name="cuisine" value={selected.id} />}
      {error && <p>Could not load cuisines: {error.message}</p>}
    </div>
  );
}
