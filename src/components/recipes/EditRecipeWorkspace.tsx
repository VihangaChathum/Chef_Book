"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Container } from "@/components/ui";
import type { RecipeRow } from "@/types/database";
import { RecipeForm } from "./RecipeForm";

export interface EditRecipeWorkspaceProps {
  recipeId: string;
}

export function EditRecipeWorkspace({ recipeId }: EditRecipeWorkspaceProps) {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [recipe, setRecipe] = useState<RecipeRow | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const meRes = await fetch("/api/auth/me", { cache: "no-store" });
        if (meRes.status === 401) {
          router.replace(`/login?redirectTo=/recipes/${recipeId}/edit`);
          return;
        }
        const mePayload = (await meRes.json()) as {
          user?: { id: string };
          error?: string;
        };
        if (!meRes.ok || !mePayload.user?.id) {
          if (active) {
            setErrorMessage(mePayload.error ?? "Unable to verify your session.");
          }
          return;
        }

        const recipeRes = await fetch(`/api/recipes/${recipeId}`, {
          cache: "no-store",
        });
        const recipePayload = (await recipeRes.json()) as {
          recipe?: RecipeRow;
          error?: string;
        };

        if (!recipeRes.ok || !recipePayload.recipe) {
          if (active) {
            setErrorMessage(recipePayload.error ?? "Recipe not found.");
          }
          return;
        }

        if (recipePayload.recipe.author_id !== mePayload.user.id) {
          if (active) {
            setErrorMessage("You can only edit recipes that you created.");
          }
          return;
        }

        if (active) {
          setUserId(mePayload.user.id);
          setRecipe(recipePayload.recipe);
        }
      } catch {
        if (active) setErrorMessage("Network error while loading recipe.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [recipeId, router]);

  return (
    <section className="py-10 sm:py-14">
      <Container size="md" className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
              Update Dish
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
              Edit Recipe
            </h1>
          </div>
          <Link href={`/recipes/${recipeId}`}>
            <Button variant="outline" size="sm">
              Back to Recipe
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="h-96 animate-pulse rounded-2xl border border-sand bg-cream-dark/60" />
        ) : !userId || !recipe ? (
          <Alert tone="error">
            {errorMessage ?? "Unable to load recipe for editing."}
          </Alert>
        ) : (
          <RecipeForm mode="edit" userId={userId} initialRecipe={recipe} />
        )}
      </Container>
    </section>
  );
}
