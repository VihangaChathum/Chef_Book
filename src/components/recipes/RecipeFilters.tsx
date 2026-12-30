"use client";

import { Button, Input } from "@/components/ui";
import {
  RECIPE_CATEGORIES,
  type RecipeSortOption,
} from "@/lib/recipes/validation";
import type { RecipeDifficulty } from "@/types/database";

export interface RecipeFilterValues {
  q: string;
  category: string;
  difficulty: RecipeDifficulty | "";
  maxPrepTime: string;
  maxCookTime: string;
  minServings: string;
  sort: RecipeSortOption;
}

export interface RecipeFiltersProps {
  values: RecipeFilterValues;
  onChange: (next: RecipeFilterValues) => void;
  onReset: () => void;
}

const SELECT_CLASSES =
  "h-11 w-full rounded-xl border border-sand bg-surface px-3.5 text-sm text-espresso focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20";

function timeChoices(selected: string) {
  const choices = new Set([15, 30, 45, 60, 90]);
  if (selected) choices.add(Number(selected));
  return [...choices].sort((a, b) => a - b);
}

export function RecipeFilters({
  values,
  onChange,
  onReset,
}: RecipeFiltersProps) {
  const hasActiveFilters =
    Boolean(values.q) ||
    Boolean(values.category) ||
    Boolean(values.difficulty) ||
    Boolean(values.maxPrepTime) ||
    Boolean(values.maxCookTime) ||
    Boolean(values.minServings) ||
    values.sort !== "newest";

  return (
    <div className="rounded-2xl border border-sand bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <Input
            name="search"
            type="search"
            placeholder="Search recipes by title or description..."
            aria-label="Search recipes"
            value={values.q}
            onChange={(e) => onChange({ ...values, q: e.target.value })}
            leftIcon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4"
              >
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="m20 20-3.5-3.5" />
              </svg>
            }
          />
        </div>

        <div>
          <select
            aria-label="Filter by category"
            value={values.category}
            onChange={(e) => onChange({ ...values, category: e.target.value })}
            className={SELECT_CLASSES}
          >
            <option value="">All categories</option>
            {RECIPE_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            aria-label="Filter by difficulty"
            value={values.difficulty}
            onChange={(e) =>
              onChange({
                ...values,
                difficulty: e.target.value as RecipeDifficulty | "",
              })
            }
            className={SELECT_CLASSES}
          >
            <option value="">All difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        <div>
          <select
            aria-label="Filter by preparation time"
            value={values.maxPrepTime}
            onChange={(e) =>
              onChange({ ...values, maxPrepTime: e.target.value })
            }
            className={SELECT_CLASSES}
          >
            <option value="">Any prep time</option>
            {timeChoices(values.maxPrepTime).map((minutes) => (
              <option key={minutes} value={minutes}>Prep up to {minutes} min</option>
            ))}
          </select>
        </div>

        <div>
          <select
            aria-label="Filter by cooking time"
            value={values.maxCookTime}
            onChange={(event) => onChange({ ...values, maxCookTime: event.target.value })}
            className={SELECT_CLASSES}
          >
            <option value="">Any cook time</option>
            <option value="0">No cooking</option>
            {timeChoices(values.maxCookTime).filter((minutes) => minutes > 0).map((minutes) => (
              <option key={minutes} value={minutes}>Cook in {minutes} min or less</option>
            ))}
          </select>
        </div>

        <div>
          <select
            aria-label="Minimum servings"
            value={values.minServings}
            onChange={(event) => onChange({ ...values, minServings: event.target.value })}
            className={SELECT_CLASSES}
          >
            <option value="">Any serving size</option>
            {Array.from({ length: 100 }, (_, index) => index + 1).map((count) => (
              <option key={count} value={count}>Serves at least {count}</option>
            ))}
          </select>
        </div>

        <div>
          <select
            aria-label="Sort recipes"
            value={values.sort}
            onChange={(e) =>
              onChange({ ...values, sort: e.target.value as RecipeSortOption })
            }
            className={SELECT_CLASSES}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="prep_time_asc">Prep time: shortest</option>
            <option value="prep_time_desc">Prep time: longest</option>
            <option value="cook_time_asc">Cook time: shortest</option>
            <option value="cook_time_desc">Cook time: longest</option>
            <option value="servings_asc">Servings: fewest first</option>
            <option value="servings_desc">Servings: most first</option>
            <option value="title_asc">Title: A–Z</option>
            <option value="title_desc">Title: Z–A</option>
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-3 flex justify-end">
          <Button type="button" variant="ghost" size="sm" onClick={onReset}>
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}
