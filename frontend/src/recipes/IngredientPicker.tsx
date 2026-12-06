import { useQuery } from "@tanstack/react-query";
import { useId, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { ingredientQueries } from "../ingredients/ingredient-queries";

interface IngredientPickerProps {
  /** Ingredient ids from the URL, as strings. */
  initialIds: string[];
}

// Type-ahead built on a native <datalist>. Selected ingredients are kept in state
// and rendered as hidden inputs, so the parent <Form> submits them as ?ingredient=<id>.
export function IngredientPicker({ initialIds }: IngredientPickerProps) {
  const { data: ingredients, error } = useQuery(ingredientQueries.list());
  const [selectedIds, setSelectedIds] = useState(initialIds);
  const [text, setText] = useState("");
  const inputId = useId();
  const listId = useId();

  const nameById = new Map(ingredients?.map((i) => [String(i.id), i.name]));
  const unselected = ingredients?.filter((i) => !selectedIds.includes(String(i.id))) ?? [];

  // adds the ingredient whose name exactly matches (case-insensitive); returns whether one was added
  function addByName(name: string): boolean {
    const match = unselected.find((i) => i.name.toLowerCase() === name.trim().toLowerCase());
    if (!match) return false;
    setSelectedIds((ids) => [...ids, String(match.id)]);
    setText("");
    return true;
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    // Picking a datalist suggestion fires a plain Event (Chrome) or an InputEvent with
    // inputType "insertReplacementText" (Firefox). Typed characters are InputEvents with
    // other types, so typing "egg" does not add egg before the user can reach "eggplant".
    const native = e.nativeEvent;
    const pickedSuggestion =
      !(native instanceof InputEvent) || native.inputType === "insertReplacementText";
    if (pickedSuggestion && addByName(e.target.value)) return;
    setText(e.target.value);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    // Enter on an exact name adds it instead of submitting the form
    if (e.key === "Enter" && addByName(text)) e.preventDefault();
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="sr-only">
        Add ingredient
      </label>
      <input
        id={inputId}
        list={listId}
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="Add an ingredient"
        autoComplete="off"
        className="min-h-11 border border-border bg-bg px-3"
      />
      <datalist id={listId}>
        {unselected.map((i) => (
          <option key={i.id} value={i.name} />
        ))}
      </datalist>

      {error && <p>Could not load ingredients: {error.message}</p>}

      {selectedIds.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {selectedIds.map((id) => (
            <li key={id}>
              <input type="hidden" name="ingredient" value={id} />
              <button
                type="button"
                onClick={() => setSelectedIds((ids) => ids.filter((x) => x !== id))}
                aria-label={`Remove ${nameById.get(id) ?? "ingredient"}`}
                className="flex min-h-9 cursor-pointer items-center gap-2 border border-border px-3 transition-opacity duration-200 hover:opacity-60"
              >
                {nameById.get(id) ?? "…"}
                <span aria-hidden="true">x</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
