"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Card, CardContent, Container } from "@/components/ui";
import { recipeText } from "@/lib/recipes/recipeText";
import { recordVisit, forgetRecipe } from "@/lib/recipes/library";
import { BookmarkButton } from "./RecipeLibrary";
import { CookingNotes } from "./CookingNotes";
import { ServingPlanner } from "./ServingPlanner";
import { OvenConverter } from "./OvenConverter";
import { KitchenTimer } from "./KitchenTimer";
import { CookingSteps } from "./CookingSteps";
import { IngredientList } from "./IngredientList";
import { RECIPE_CATEGORIES } from "@/lib/recipes/validation";
import type { RecipeWithAuthor } from "@/types/database";

export interface RecipeDetailViewProps {
  recipeId: string;
}

function getCategoryLabel(slug: string): string {
  return (
    RECIPE_CATEGORIES.find((c) => c.value === slug)?.label ??
    slug.replace(/-/g, " ")
  );
}

function formatItem(item: unknown): string {
  if (typeof item === "string") return item;
  if (item && typeof item === "object") {
    const obj = item as Record<string, unknown>;
    if (typeof obj.text === "string") return obj.text;
    const parts = [obj.amount, obj.unit, obj.name].filter(Boolean);
    if (parts.length > 0) return parts.join(" ");
  }
  return String(item);
}

export function RecipeDetailView({ recipeId }: RecipeDetailViewProps) {
  const router = useRouter();
  const [recipe, setRecipe] = useState<RecipeWithAuthor | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shareStatus, setShareStatus] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const [recipeRes, meRes] = await Promise.all([
          fetch(`/api/recipes/${recipeId}`, { cache: "no-store" }),
          fetch("/api/auth/me", { cache: "no-store" }).catch(() => null),
        ]);

        const recipePayload = (await recipeRes.json()) as {
          recipe?: RecipeWithAuthor;
          error?: string;
        };

        if (!recipeRes.ok || !recipePayload.recipe) {
          if (active) {
            setErrorMessage(recipePayload.error ?? "Recipe not found.");
          }
          return;
        }

        let userId: string | null = null;
        if (meRes && meRes.ok) {
          const mePayload = (await meRes.json()) as { user?: { id: string } };
          userId = mePayload.user?.id ?? null;
        }

        if (active) {
          recordVisit(recipePayload.recipe);
          setRecipe(recipePayload.recipe);
          setCurrentUserId(userId);
        }
      } catch {
        if (active) {
          setErrorMessage("Network error while loading recipe details.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [recipeId]);

  async function shareRecipe(id: string, title: string) {
    setShareStatus("");
    const url = new URL(`/recipes/${encodeURIComponent(id)}`, window.location.origin).href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareStatus("Recipe link copied.");
    } catch {
      setShareStatus(`Copy this link to share the recipe — ${url}`);
    }
  }

  async function handleDelete() {
    if (!recipe) return;
    setIsDeleting(true);
    setErrorMessage(null);
    try {
      const response = await fetch(`/api/recipes/${recipe.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        setErrorMessage(payload.error ?? "Failed to delete recipe.");
        return;
      }
      forgetRecipe(recipe.id);
      router.push("/my-recipes");
      router.refresh();
    } catch {
      setErrorMessage("Network error while deleting recipe.");
    } finally {
      setIsDeleting(false);
    }
  }

  if (isLoading) {
    return (
      <section className="py-12">
        <Container size="md" className="space-y-6">
          <div className="h-72 animate-pulse rounded-3xl bg-cream-dark" />
          <div className="h-10 w-2/3 animate-pulse rounded bg-cream-dark" />
          <div className="h-32 animate-pulse rounded-2xl bg-cream-dark" />
        </Container>
      </section>
    );
  }

  if (!recipe) {
    return (
      <section className="py-12">
        <Container size="md" className="space-y-4">
          <Alert tone="error">{errorMessage ?? "Recipe not found."}</Alert>
          <Link href="/recipes">
            <Button variant="outline" size="md">
              Back to Discover
            </Button>
          </Link>
        </Container>
      </section>
    );
  }

  const isOwner = Boolean(currentUserId && currentUserId === recipe.author_id);
  const sessionKey = ["chef-book", currentUserId ?? "guest", recipe.id, recipe.updated_at].join(":");
  const ingredients = Array.isArray(recipe.ingredients)
    ? recipe.ingredients.map(formatItem)
    : [];
  const instructions = Array.isArray(recipe.instructions)
    ? recipe.instructions.map(formatItem)
    : [];
  const authorName =
    recipe.author?.full_name || recipe.author?.username || "Chef_Book Cook";
  const authorHandle = recipe.author?.username
    ? `@${recipe.author.username}`
    : "";

  return (
    <article className="recipe-sheet py-10 sm:py-14 print:py-0">
      <Container size="md" className="space-y-8">
        {errorMessage && <Alert tone="error">{errorMessage}</Alert>}

        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            href="/recipes"
            className="text-sm font-medium text-charcoal hover:text-terracotta"
          >
            &larr; Back to all recipes
          </Link>

          {isOwner && (
            <div className="flex flex-wrap items-center gap-2.5">
              <Link href={`/recipes/${recipe.id}/edit`}>
                <Button variant="outline" size="sm">
                  Edit Recipe
                </Button>
              </Link>
              {confirmDelete ? (
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    isLoading={isDeleting}
                    onClick={handleDelete}
                  >
                    Confirm Delete
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isDeleting}
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-danger hover:bg-danger-soft"
                  onClick={() => setConfirmDelete(true)}
                >
                  Delete
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 print:hidden">
          <Button size="sm" variant="outline" onClick={() => window.print()}>
            Print recipe
          </Button>
          <a
            className="inline-flex h-9 items-center rounded-full border border-sand bg-surface px-3.5 text-sm font-medium hover:bg-cream-dark"
            download={`recipe-${recipe.slug || recipe.id}.txt`}
            href={"data:text/plain;charset=utf-8," + encodeURIComponent(
              recipeText(recipe, authorName, ingredients, instructions),
            )}
          >
            Download recipe
          </a>
          {recipe.is_published && (
            <>
              <BookmarkButton key={recipe.id} id={recipe.id} title={recipe.title} />
              <Button size="sm" variant="outline" onClick={() => shareRecipe(recipe.id, recipe.title)}>
                Share recipe
              </Button>
              <p role="status" className="break-all text-sm text-charcoal">{shareStatus}</p>
            </>
          )}
        </div>

        {/* Hero Image */}
        <div className="print:hidden overflow-hidden rounded-3xl border border-sand bg-gradient-to-br from-terracotta-soft via-cream-dark to-sage-soft shadow-[var(--shadow-card)]">
          {recipe.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={recipe.image_url}
              alt={recipe.title}
              className="h-72 w-full object-cover sm:h-96"
            />
          ) : (
            <div className="flex h-56 items-center justify-center p-8 text-center">
              <span className="font-display text-2xl font-bold text-espresso/60">
                {recipe.title}
              </span>
            </div>
          )}
        </div>

        {/* Header & Meta */}
        <header className="space-y-4">
          <p className="text-sm font-medium text-charcoal">
            <Link
              href={`/recipes?category=${encodeURIComponent(recipe.category)}`}
              className="underline underline-offset-4 hover:text-terracotta"
            >
              {getCategoryLabel(recipe.category)}
            </Link>
            {" · "}
            <span className="capitalize">{recipe.difficulty}</span>
            {!recipe.is_published && " · Draft"}
          </p>

          <h1 className="font-display text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
            {recipe.title}
          </h1>

          {recipe.description && (
            <p className="text-base leading-relaxed text-charcoal sm:text-lg">
              {recipe.description}
            </p>
          )}

          {/* Creator & Timing Summary */}
          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-sand bg-surface p-4 sm:grid-cols-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-stone">
                Creator
              </p>
              <p className="mt-1 text-sm font-semibold text-espresso">
                {authorName}
              </p>
              {authorHandle && (
                <p className="text-xs text-stone">{authorHandle}</p>
              )}
              {!isOwner && (
                <Link
                  href={`/messages?to=${recipe.author_id}`}
                  className="print:hidden mt-1 inline-block text-xs font-semibold text-terracotta hover:underline"
                >
                  Message creator
                </Link>
              )}
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-stone">
                Prep Time
              </p>
              <p className="mt-1 text-sm font-semibold text-espresso">
                {recipe.prep_time_minutes !== null
                  ? `${recipe.prep_time_minutes} min`
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-stone">
                Cook Time
              </p>
              <p className="mt-1 text-sm font-semibold text-espresso">
                {recipe.cook_time_minutes !== null
                  ? `${recipe.cook_time_minutes} min`
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-stone">
                Servings
              </p>
              <p className="mt-1 text-sm font-semibold text-espresso">
                {recipe.servings !== null ? `${recipe.servings} servings` : "—"}
              </p>
            </div>
          </div>
        </header>

        <ServingPlanner key={sessionKey + ":plan"} sessionKey={sessionKey} prep={recipe.prep_time_minutes} cook={recipe.cook_time_minutes} />
        <OvenConverter key={sessionKey + ":oven"} />
        <KitchenTimer key={sessionKey} sessionKey={sessionKey} minutes={recipe.cook_time_minutes} />

        {/* Ingredients & Instructions */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardContent className="p-6">
              <h2 className="font-display text-xl font-bold text-espresso">
                Ingredients
              </h2>
              <IngredientList key={sessionKey} sessionKey={sessionKey} items={ingredients} />
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardContent className="p-6">
              <h2 className="font-display text-xl font-bold text-espresso">
                Step-by-Step Instructions
              </h2>
              <CookingSteps key={sessionKey} sessionKey={sessionKey} steps={instructions} />
            </CardContent>
          </Card>
        </div>

        <CookingNotes key={sessionKey} sessionKey={sessionKey} />
      </Container>
    </article>
  );
}
