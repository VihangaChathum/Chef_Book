"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Container } from "@/components/ui";
import { RecipeForm } from "./RecipeForm";

export function CreateRecipeWorkspace() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.status === 401) {
          router.replace("/login?redirectTo=/recipes/new");
          return;
        }
        const payload = (await res.json()) as {
          user?: { id: string };
          error?: string;
        };
        if (!res.ok || !payload.user?.id) {
          if (active) {
            setErrorMessage(payload.error ?? "Unable to verify your session.");
          }
          return;
        }
        if (active) setUserId(payload.user.id);
      } catch {
        if (active) setErrorMessage("Network error while verifying session.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    checkAuth();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <section className="py-10 sm:py-14">
      <Container size="md" className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
            Share a Dish
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
            Create New Recipe
          </h1>
          <p className="mt-2 text-sm text-charcoal">
            Add ingredients, step-by-step instructions, and a dish photo.
          </p>
        </div>

        {isLoading ? (
          <div className="h-96 animate-pulse rounded-2xl border border-sand bg-cream-dark/60" />
        ) : !userId ? (
          <Alert tone="error">
            {errorMessage ?? "Please log in to create a recipe."}
          </Alert>
        ) : (
          <RecipeForm mode="create" userId={userId} />
        )}
      </Container>
    </section>
  );
}
