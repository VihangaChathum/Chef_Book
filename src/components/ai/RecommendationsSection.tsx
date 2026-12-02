"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Alert, Badge, Card, CardContent } from "@/components/ui";
import type { RecipeRow } from "@/types/database";

type RecommendedRecipe = RecipeRow & { similarity?: number };

export function RecommendationsSection() {
  const [recipes, setRecipes] = useState<RecommendedRecipe[]>([]);
  const [mode, setMode] = useState<
    "personalized_pgvector" | "fallback_popular" | null
  >(null);
  const [reason, setReason] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadRecommendations() {
      setIsLoading(true);
      try {
        const res = await fetch("/api/ai/recommendations?limit=6", {
          cache: "no-store",
        });
        const payload = (await res.json()) as {
          mode?: "personalized_pgvector" | "fallback_popular";
          reason?: string;
          recipes?: RecommendedRecipe[];
          error?: string;
        };

        if (!res.ok) {
          if (active) {
            setErrorMessage(
              payload.error ?? "Unable to load recommendations right now.",
            );
          }
          return;
        }

        if (active) {
          setRecipes(payload.recipes ?? []);
          setMode(payload.mode ?? null);
          setReason(payload.reason ?? null);
        }
      } catch {
        if (active) {
          setErrorMessage("Network error while loading recommendations.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadRecommendations();
    return () => {
      active = false;
    };
  }, []);

  return (
    <Card>
      <CardContent className="space-y-5 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Badge tone="sage" className="mb-2">
              Recommended For You
            </Badge>
            <h2 className="font-display text-2xl font-bold text-espresso">
              Recipe Recommendations
            </h2>
            {reason && <p className="mt-1 text-sm text-charcoal">{reason}</p>}
          </div>

          {mode && (
            <Badge
              tone={mode === "personalized_pgvector" ? "terracotta" : "neutral"}
            >
              {mode === "personalized_pgvector"
                ? "AI Personalized"
                : "Community Fallback"}
            </Badge>
          )}
        </div>

        {errorMessage && <Alert tone="error">{errorMessage}</Alert>}

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-40 animate-pulse rounded-2xl border border-sand bg-cream-dark/60"
              />
            ))}
          </div>
        ) : recipes.length === 0 ? (
          <p className="py-6 text-center text-sm text-stone">
            No published recipes are available to recommend yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recipes.map((recipe) => (
              <Link
                key={recipe.id}
                href={`/recipes/${recipe.id}`}
                className="flex flex-col justify-between rounded-2xl border border-sand bg-cream/30 p-4 transition-colors hover:border-terracotta/50 hover:bg-surface"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="neutral" className="capitalize">
                      {recipe.category.replace(/-/g, " ")}
                    </Badge>
                    {typeof recipe.similarity === "number" && (
                      <Badge tone="sage">
                        {Math.round(recipe.similarity * 100)}% match
                      </Badge>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-espresso">
                    {recipe.title}
                  </h3>
                  {recipe.description && (
                    <p className="mt-1.5 line-clamp-2 text-sm text-charcoal">
                      {recipe.description}
                    </p>
                  )}
                </div>

                <p className="mt-4 text-xs font-medium text-terracotta">
                  View recipe &rarr;
                </p>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
