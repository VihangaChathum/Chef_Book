"use client";

import { useState } from "react";
import { Card, CardContent, Input } from "@/components/ui";
import { TagSuggestionWidget } from "./TagSuggestionWidget";

export function TagAssistantWorkspace() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [ingredientsInput, setIngredientsInput] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const ingredients = ingredientsInput
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <Card>
      <CardContent className="space-y-5 p-6 sm:p-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-espresso sm:text-3xl">
            Recipe Tagging Workspace
          </h1>
          <p className="mt-1 text-sm text-charcoal">
            Enter your recipe title, description, and ingredients to generate
            tag suggestions, then accept or reject them before saving.
          </p>
        </div>

        <Input
          name="recipeTitle"
          label="Recipe title"
          placeholder="e.g., Crispy Garlic Parmesan Gnocchi"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div className="space-y-1.5">
          <label
            htmlFor="recipeDesc"
            className="block text-sm font-medium text-espresso"
          >
            Description (optional)
          </label>
          <textarea
            id="recipeDesc"
            rows={2}
            placeholder="Quick weeknight skillet gnocchi with brown butter and sage..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-sand bg-surface px-4 py-2.5 text-sm text-espresso placeholder:text-stone focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
          />
        </div>

        <Input
          name="recipeIngredients"
          label="Ingredients (comma-separated)"
          placeholder="gnocchi, butter, garlic, sage, parmesan"
          value={ingredientsInput}
          onChange={(e) => setIngredientsInput(e.target.value)}
        />

        <TagSuggestionWidget
          title={title}
          description={description}
          ingredients={ingredients}
          selectedTags={selectedTags}
          onChangeTags={setSelectedTags}
        />
      </CardContent>
    </Card>
  );
}
