"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Alert, Badge, Button, Card, CardContent } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ReviewWithAuthor } from "@/types/database";
import { ReviewImageUpload } from "./ReviewImageUpload";

export interface RecipeReviewsSectionProps {
  recipeId: string;
  currentUserId: string | null;
}

function StarDisplay({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-amber" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          viewBox="0 0 24 24"
          fill={star <= rating ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m12 3 2.8 5.68 6.27.91-4.54 4.42 1.07 6.24L12 17.3l-5.6 2.95 1.07-6.24L2.93 9.59l6.27-.91L12 3Z"
          />
        </svg>
      ))}
    </span>
  );
}

export function RecipeReviewsSection({
  recipeId,
  currentUserId,
}: RecipeReviewsSectionProps) {
  const [reviews, setReviews] = useState<ReviewWithAuthor[]>([]);
  const [averageRating, setAverageRating] = useState<number | null>(null);
  const [reviewCount, setReviewCount] = useState(0);

  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imagePath, setImagePath] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function refreshReviews() {
    const res = await fetch(`/api/recipes/${recipeId}/reviews`, {
      cache: "no-store",
    });
    const payload = (await res.json()) as {
      reviews?: ReviewWithAuthor[];
      averageRating?: number | null;
      reviewCount?: number;
      error?: string;
    };
    if (!res.ok) {
      throw new Error(payload.error ?? "Failed to load reviews.");
    }
    setReviews(payload.reviews ?? []);
    setAverageRating(payload.averageRating ?? null);
    setReviewCount(payload.reviewCount ?? 0);
  }

  useEffect(() => {
    let active = true;

    async function load() {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/recipes/${recipeId}/reviews`, {
          cache: "no-store",
        });
        const payload = (await res.json()) as {
          reviews?: ReviewWithAuthor[];
          averageRating?: number | null;
          reviewCount?: number;
          error?: string;
        };
        if (!res.ok) {
          if (active) setErrorMessage(payload.error ?? "Failed to load reviews.");
          return;
        }
        if (active) {
          const list = payload.reviews ?? [];
          setReviews(list);
          setAverageRating(payload.averageRating ?? null);
          setReviewCount(payload.reviewCount ?? 0);

          const own = currentUserId
            ? list.find((r) => r.author_id === currentUserId)
            : undefined;
          if (own) {
            setRating(own.rating);
            setBody(own.body ?? "");
            setImageUrl(own.image_url);
            setImagePath(own.image_path);
          }
        }
      } catch {
        if (active) setErrorMessage("Network error while loading reviews.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [recipeId, currentUserId]);

  const existingOwnReview = currentUserId
    ? reviews.find((r) => r.author_id === currentUserId)
    : undefined;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      const endpoint = existingOwnReview
        ? `/api/reviews/${existingOwnReview.id}`
        : `/api/recipes/${recipeId}/reviews`;
      const method = existingOwnReview ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          body: body.trim() || null,
          imageUrl,
          imagePath,
        }),
      });

      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMessage(payload.error ?? "Unable to save review.");
        return;
      }

      await refreshReviews();
      setSuccessMessage(
        existingOwnReview
          ? "Your review has been updated."
          : "Thank you! Your review has been published.",
      );
    } catch {
      setErrorMessage("Network error while submitting review.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteOwnReview() {
    if (!existingOwnReview || isSubmitting) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/reviews/${existingOwnReview.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const payload = (await res.json()) as { error?: string };
        setErrorMessage(payload.error ?? "Unable to delete review.");
        return;
      }

      setRating(5);
      setBody("");
      setImageUrl(null);
      setImagePath(null);
      await refreshReviews();
      setSuccessMessage("Your review has been removed.");
    } catch {
      setErrorMessage("Network error while deleting review.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-espresso">
              Ratings &amp; Reviews
            </h2>
            <p className="mt-1 text-sm text-charcoal">
              {reviewCount === 0
                ? "No ratings yet."
                : `${averageRating} out of 5 average from ${reviewCount} ${
                    reviewCount === 1 ? "review" : "reviews"
                  }`}
            </p>
          </div>
          {averageRating !== null && (
            <Badge tone="amber" className="px-3 py-1 text-sm font-bold">
              ★ {averageRating} ({reviewCount})
            </Badge>
          )}
        </div>

        {errorMessage && <Alert tone="error">{errorMessage}</Alert>}
        {successMessage && <Alert tone="success">{successMessage}</Alert>}

        {currentUserId ? (
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-sand bg-cream/40 p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-semibold text-espresso">
                {existingOwnReview ? "Update your review" : "Rate this recipe"}
              </span>

              <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setRating(star)}
                    aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    className={cn(
                      "rounded-lg p-1 transition-colors cursor-pointer",
                      star <= rating ? "text-amber" : "text-sand hover:text-amber/60",
                    )}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-6 w-6"
                      aria-hidden="true"
                    >
                      <path d="m12 3 2.8 5.68 6.27.91-4.54 4.42 1.07 6.24L12 17.3l-5.6 2.95 1.07-6.24L2.93 9.59l6.27-.91L12 3Z" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={3}
              placeholder="Share your tasting notes or adjustments (optional)..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-sand bg-surface px-4 py-3 text-sm text-espresso placeholder:text-stone focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20 disabled:opacity-70"
            />

            <ReviewImageUpload
              userId={currentUserId}
              imageUrl={imageUrl}
              imagePath={imagePath}
              disabled={isSubmitting}
              onUploaded={({ imageUrl: url, imagePath: path }) => {
                setImageUrl(url);
                setImagePath(path);
              }}
            />

            <div className="flex flex-wrap items-center justify-end gap-2">
              {existingOwnReview && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-danger hover:bg-danger-soft"
                  disabled={isSubmitting}
                  onClick={handleDeleteOwnReview}
                >
                  Delete Review
                </Button>
              )}
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isSubmitting}
              >
                {isSubmitting
                  ? "Saving..."
                  : existingOwnReview
                    ? "Update Review"
                    : "Submit Review"}
              </Button>
            </div>
          </form>
        ) : (
          <Alert tone="info">
            Log in to submit a rating, written review, or dish photo.
          </Alert>
        )}

        {isLoading ? (
          <div className="space-y-3">
            <div className="h-24 animate-pulse rounded-xl bg-cream-dark" />
          </div>
        ) : reviews.length === 0 ? (
          <p className="py-4 text-center text-sm text-stone">
            No written reviews yet.
          </p>
        ) : (
          <ul className="space-y-4">
            {reviews.map((review) => {
              const authorLabel =
                review.author?.full_name ||
                review.author?.username ||
                "Chef_Book Cook";

              return (
                <li
                  key={review.id}
                  className="rounded-xl border border-sand/80 bg-surface p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-semibold text-espresso">
                        {authorLabel}
                      </span>
                      <StarDisplay rating={review.rating} />
                    </div>
                    <span className="text-xs text-stone">
                      {new Date(review.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {review.body && (
                    <p className="mt-2 text-sm leading-relaxed text-charcoal">
                      {review.body}
                    </p>
                  )}

                  {review.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={review.image_url}
                      alt={`Review photo by ${authorLabel}`}
                      className="mt-3 h-40 w-full max-w-xs rounded-xl border border-sand object-cover"
                    />
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
