"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";

export interface LikeButtonProps {
  recipeId: string;
}

export function LikeButton({ recipeId }: LikeButtonProps) {
  const [likeCount, setLikeCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadLikes() {
      try {
        const res = await fetch(`/api/recipes/${recipeId}/likes`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const payload = (await res.json()) as {
          likeCount?: number;
          likedByCurrentUser?: boolean;
        };
        if (active) {
          setLikeCount(payload.likeCount ?? 0);
          setLiked(Boolean(payload.likedByCurrentUser));
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadLikes();
    return () => {
      active = false;
    };
  }, [recipeId]);

  async function handleToggleLike() {
    if (isSubmitting) return;
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const method = liked ? "DELETE" : "POST";
      const res = await fetch(`/api/recipes/${recipeId}/likes`, { method });
      const payload = (await res.json()) as {
        likeCount?: number;
        likedByCurrentUser?: boolean;
        error?: string;
      };

      if (res.status === 401) {
        setErrorMessage("Please log in to like recipes.");
        return;
      }

      if (!res.ok) {
        setErrorMessage(payload.error ?? "Unable to update like.");
        return;
      }

      setLikeCount(payload.likeCount ?? likeCount);
      setLiked(Boolean(payload.likedByCurrentUser));
    } catch {
      setErrorMessage("Network error while updating like.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-start gap-1.5">
      <Button
        type="button"
        variant={liked ? "primary" : "outline"}
        size="sm"
        disabled={isLoading || isSubmitting}
        isLoading={isSubmitting}
        aria-pressed={liked}
        onClick={handleToggleLike}
      >
        <svg
          viewBox="0 0 24 24"
          fill={liked ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="2"
          className={cn("h-4 w-4", liked ? "text-white" : "text-terracotta")}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 21s-7-4.35-9.33-8.28C.72 9.42 2.45 5.5 6.2 5.1c2.1-.22 4.1.8 5.8 2.7 1.7-1.9 3.7-2.92 5.8-2.7 3.75.4 5.48 4.32 3.53 7.62C19 16.65 12 21 12 21Z"
          />
        </svg>
        <span>{liked ? "Liked" : "Like"}</span>
        <span className="rounded-full bg-black/10 px-2 py-0.5 text-xs font-bold">
          {isLoading ? "…" : likeCount}
        </span>
      </Button>
      {errorMessage && (
        <p role="alert" className="text-xs font-medium text-danger">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
