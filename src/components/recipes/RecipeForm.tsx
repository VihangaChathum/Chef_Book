"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Card, CardContent, Input } from "@/components/ui";
import { RECIPE_CATEGORIES } from "@/lib/recipes/validation";
import type { RecipeDifficulty, RecipeRow } from "@/types/database";
import { RecipeImageUpload } from "./RecipeImageUpload";

export interface RecipeFormProps {
  mode: "create" | "edit";
  userId: string;
  initialRecipe?: RecipeRow;
}

interface RecipeFormErrors {
  title?: string;
  description?: string;
  category?: string;
  ingredients?: string;
  instructions?: string;
  prepTimeMinutes?: string;
  cookTimeMinutes?: string;
  servings?: string;
}

function normalizeStringArray(jsonVal: unknown): string[] {
  if (!Array.isArray(jsonVal) || jsonVal.length === 0) return [""];
  return jsonVal.map((item) => {
    if (typeof item === "string") return item;
    if (item && typeof item === "object" && "text" in item) {
      return String((item as { text: unknown }).text ?? "");
    }
    return JSON.stringify(item);
  });
}

export function RecipeForm({ mode, userId, initialRecipe }: RecipeFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialRecipe?.title ?? "");
  const [description, setDescription] = useState(
    initialRecipe?.description ?? "",
  );
  const [category, setCategory] = useState(
    initialRecipe?.category ?? "weeknight-dinners",
  );
  const [difficulty, setDifficulty] = useState<RecipeDifficulty>(
    initialRecipe?.difficulty ?? "medium",
  );
  const [prepTimeMinutes, setPrepTimeMinutes] = useState(
    initialRecipe?.prep_time_minutes !== null &&
      initialRecipe?.prep_time_minutes !== undefined
      ? String(initialRecipe.prep_time_minutes)
      : "",
  );
  const [cookTimeMinutes, setCookTimeMinutes] = useState(
    initialRecipe?.cook_time_minutes !== null &&
      initialRecipe?.cook_time_minutes !== undefined
      ? String(initialRecipe.cook_time_minutes)
      : "",
  );
  const [servings, setServings] = useState(
    initialRecipe?.servings !== null && initialRecipe?.servings !== undefined
      ? String(initialRecipe.servings)
      : "",
  );
  const [ingredients, setIngredients] = useState<string[]>(() =>
    normalizeStringArray(initialRecipe?.ingredients),
  );
  const [instructions, setInstructions] = useState<string[]>(() =>
    normalizeStringArray(initialRecipe?.instructions),
  );
  const [imageUrl, setImageUrl] = useState<string | null>(
    initialRecipe?.image_url ?? null,
  );
  const [imagePath, setImagePath] = useState<string | null>(
    initialRecipe?.image_path ?? null,
  );
  const [isPublished, setIsPublished] = useState(
    initialRecipe?.is_published ?? true,
  );

  const [fieldErrors, setFieldErrors] = useState<RecipeFormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validateForm(): boolean {
    const errors: RecipeFormErrors = {};

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 3 || trimmedTitle.length > 120) {
      errors.title = "Title must be between 3 and 120 characters.";
    }

    if (description.trim().length > 2000) {
      errors.description = "Description must be 2000 characters or fewer.";
    }

    const cleanIngredients = ingredients.map((i) => i.trim()).filter(Boolean);
    if (cleanIngredients.length === 0) {
      errors.ingredients = "Please add at least one ingredient.";
    }

    const cleanInstructions = instructions.map((s) => s.trim()).filter(Boolean);
    if (cleanInstructions.length === 0) {
      errors.instructions = "Please add at least one instruction step.";
    }

    if (prepTimeMinutes !== "") {
      const n = Number(prepTimeMinutes);
      if (!Number.isInteger(n) || n < 0 || n > 1440) {
        errors.prepTimeMinutes = "Enter a whole number between 0 and 1440.";
      }
    }

    if (cookTimeMinutes !== "") {
      const n = Number(cookTimeMinutes);
      if (!Number.isInteger(n) || n < 0 || n > 1440) {
        errors.cookTimeMinutes = "Enter a whole number between 0 and 1440.";
      }
    }

    if (servings !== "") {
      const n = Number(servings);
      if (!Number.isInteger(n) || n < 1 || n > 100) {
        errors.servings = "Servings must be a whole number between 1 and 100.";
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    if (!validateForm()) return;

    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      category,
      difficulty,
      prepTimeMinutes: prepTimeMinutes === "" ? null : Number(prepTimeMinutes),
      cookTimeMinutes: cookTimeMinutes === "" ? null : Number(cookTimeMinutes),
      servings: servings === "" ? null : Number(servings),
      ingredients: ingredients.map((i) => i.trim()).filter(Boolean),
      instructions: instructions.map((s) => s.trim()).filter(Boolean),
      imageUrl,
      imagePath,
      isPublished,
    };

    setIsSubmitting(true);
    try {
      const endpoint =
        mode === "create"
          ? "/api/recipes"
          : `/api/recipes/${initialRecipe?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as {
        recipe?: RecipeRow;
        error?: string;
      };

      if (!response.ok || !data.recipe) {
        setServerError(data.error ?? "Unable to save recipe. Please try again.");
        return;
      }

      router.push(`/recipes/${data.recipe.id}`);
      router.refresh();
    } catch {
      setServerError("Network error while saving recipe. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardContent className="p-6 sm:p-8">
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {serverError && <Alert tone="error">{serverError}</Alert>}

          <Input
            name="title"
            label="Recipe title"
            placeholder="e.g., Charred Harissa Chickpeas & Whipped Yogurt"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={fieldErrors.title}
            disabled={isSubmitting}
            required
          />

          <div className="space-y-1.5">
            <label
              htmlFor="description"
              className="block text-sm font-medium text-espresso"
            >
              Description
            </label>
            <textarea
              id="description"
              rows={3}
              placeholder="Share the story behind this dish, flavor notes, or serving tips..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-sand bg-surface px-4 py-3 text-sm text-espresso placeholder:text-stone focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20 disabled:opacity-70"
            />
            {fieldErrors.description && (
              <p role="alert" className="text-xs font-medium text-danger">
                {fieldErrors.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="category"
                className="block text-sm font-medium text-espresso"
              >
                Category
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={isSubmitting}
                className="h-11 w-full rounded-xl border border-sand bg-surface px-3.5 text-sm text-espresso focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
              >
                {RECIPE_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="difficulty"
                className="block text-sm font-medium text-espresso"
              >
                Difficulty
              </label>
              <select
                id="difficulty"
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(e.target.value as RecipeDifficulty)
                }
                disabled={isSubmitting}
                className="h-11 w-full rounded-xl border border-sand bg-surface px-3.5 text-sm text-espresso focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              name="prepTimeMinutes"
              type="number"
              min={0}
              max={1440}
              label="Prep time (min)"
              placeholder="15"
              value={prepTimeMinutes}
              onChange={(e) => setPrepTimeMinutes(e.target.value)}
              error={fieldErrors.prepTimeMinutes}
              disabled={isSubmitting}
            />
            <Input
              name="cookTimeMinutes"
              type="number"
              min={0}
              max={1440}
              label="Cook time (min)"
              placeholder="30"
              value={cookTimeMinutes}
              onChange={(e) => setCookTimeMinutes(e.target.value)}
              error={fieldErrors.cookTimeMinutes}
              disabled={isSubmitting}
            />
            <Input
              name="servings"
              type="number"
              min={1}
              max={100}
              label="Servings"
              placeholder="4"
              value={servings}
              onChange={(e) => setServings(e.target.value)}
              error={fieldErrors.servings}
              disabled={isSubmitting}
            />
          </div>

          <RecipeImageUpload
            userId={userId}
            imageUrl={imageUrl}
            imagePath={imagePath}
            disabled={isSubmitting}
            onUploaded={({ imageUrl: url, imagePath: path }) => {
              setImageUrl(url);
              setImagePath(path);
            }}
          />

          {/* Ingredients List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-espresso">
                Ingredients
              </label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isSubmitting}
                onClick={() => setIngredients((prev) => [...prev, ""])}
              >
                + Add ingredient
              </Button>
            </div>

            {fieldErrors.ingredients && (
              <p role="alert" className="text-xs font-medium text-danger">
                {fieldErrors.ingredients}
              </p>
            )}

            <div className="space-y-2">
              {ingredients.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    aria-label={`Ingredient ${idx + 1}`}
                    placeholder={`e.g., 2 tbsp olive oil`}
                    value={item}
                    disabled={isSubmitting}
                    onChange={(e) =>
                      setIngredients((prev) =>
                        prev.map((val, i) => (i === idx ? e.target.value : val)),
                      )
                    }
                  />
                  {ingredients.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() =>
                        setIngredients((prev) =>
                          prev.filter((_, i) => i !== idx),
                        )
                      }
                    >
                      Remove
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Step-by-Step Instructions */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-espresso">
                Step-by-step instructions
              </label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isSubmitting}
                onClick={() => setInstructions((prev) => [...prev, ""])}
              >
                + Add step
              </Button>
            </div>

            {fieldErrors.instructions && (
              <p role="alert" className="text-xs font-medium text-danger">
                {fieldErrors.instructions}
              </p>
            )}

            <div className="space-y-3">
              {instructions.map((step, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <span className="mt-2.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-terracotta-soft text-xs font-bold text-terracotta-dark">
                    {idx + 1}
                  </span>
                  <textarea
                    rows={2}
                    aria-label={`Step ${idx + 1}`}
                    placeholder={`Describe step ${idx + 1}...`}
                    value={step}
                    disabled={isSubmitting}
                    onChange={(e) =>
                      setInstructions((prev) =>
                        prev.map((val, i) => (i === idx ? e.target.value : val)),
                      )
                    }
                    className="w-full rounded-xl border border-sand bg-surface px-4 py-2.5 text-sm text-espresso placeholder:text-stone focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
                  />
                  {instructions.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() =>
                        setInstructions((prev) =>
                          prev.filter((_, i) => i !== idx),
                        )
                      }
                    >
                      Remove
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Publish Toggle */}
          <label className="flex items-center gap-3 rounded-xl border border-sand bg-cream/60 px-4 py-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              disabled={isSubmitting}
              className="h-4 w-4 accent-terracotta"
            />
            <span className="text-sm text-espresso">
              <span className="font-semibold">Publish recipe</span>{" "}
              <span className="text-stone">
                (uncheck to save as a private draft)
              </span>
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-sand pt-5">
            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={isSubmitting}
              onClick={() => router.back()}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isSubmitting}
            >
              {isSubmitting
                ? "Saving..."
                : mode === "create"
                  ? "Publish Recipe"
                  : "Save Changes"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
