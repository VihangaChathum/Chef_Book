"use client";

import { useEffect, useState } from "react";
import { LikeButton } from "./LikeButton";
import { RecipeCommentsSection } from "./RecipeCommentsSection";
import { RecipeReviewsSection } from "./RecipeReviewsSection";

export interface RecipeSocialPanelProps {
  recipeId: string;
}

export function RecipeSocialPanel({ recipeId }: RecipeSocialPanelProps) {
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!res.ok) return;
        const payload = (await res.json()) as { user?: { id: string } };
        if (active) {
          setCurrentUserId(payload.user?.id ?? null);
        }
      } catch {
        // Visitor browsing without active session.
      }
    }

    loadSession();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sand bg-surface p-4 sm:p-5">
        <div>
          <p className="text-sm font-semibold text-espresso">
            Enjoyed this recipe?
          </p>
          <p className="text-xs text-stone">
            Leave a like, rate the dish, or ask the creator a question below.
          </p>
        </div>
        <LikeButton recipeId={recipeId} />
      </div>

      <RecipeReviewsSection
        recipeId={recipeId}
        currentUserId={currentUserId}
      />

      <RecipeCommentsSection
        recipeId={recipeId}
        currentUserId={currentUserId}
      />
    </div>
  );
}
