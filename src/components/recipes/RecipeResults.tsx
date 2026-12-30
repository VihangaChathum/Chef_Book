"use client";

import { useState } from "react";
import { readProgress, saveProgress } from "@/lib/recipes/cookingSession";
import type { RecipeWithAuthor } from "@/types/database";
import { Button } from "@/components/ui";
import { RecipeCard } from "./RecipeCard";

interface RecipeResultsProps {
  recipes: RecipeWithAuthor[];
  showEditAction?: boolean;
}

export function RecipeResults({ recipes, showEditAction }: RecipeResultsProps) {
  const key = "chef-book:compact-recipes";
  const [compact, setCompact] = useState(() => readProgress(key) === true);

  function toggleLayout() {
    setCompact(!compact);
    saveProgress(key, !compact);
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button
          size="sm"
          variant="outline"
          aria-pressed={compact}
          onClick={toggleLayout}
        >
          Compact list
        </Button>
      </div>
      <div className={compact ? "border-t border-sand" : "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"}>
        {recipes.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            compact={compact}
            showEditAction={showEditAction}
          />
        ))}
      </div>
    </div>
  );
}
