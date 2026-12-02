import { AuthAppError, mapSupabaseAuthError } from "../auth/errors.ts";
import { requireOwnership } from "../auth/guards.ts";
import { STORAGE_BUCKETS } from "../supabase/storage.ts";
import type { ReviewRow, ReviewWithAuthor } from "../../types/database.ts";
import {
  isUuid,
  validateCreateReviewInput,
  validateUpdateReviewInput,
} from "./validation.ts";

const REVIEW_WITH_AUTHOR_SELECT =
  "*, author:profiles(id, username, full_name, avatar_url)";

export interface RecipeReviewsResult {
  reviews: ReviewWithAuthor[];
  averageRating: number | null;
  reviewCount: number;
}

export interface ReviewsSupabaseClient {
  from: (table: "recipes" | "reviews") => {
    select: (columns: string) => {
      eq: (col: string, val: unknown) => {
        maybeSingle: () => PromiseLike<{
          data: Record<string, unknown> | null;
          error: { message?: string; code?: string; status?: number } | null;
        }>;
        eq: (col: string, val: unknown) => {
          maybeSingle: () => PromiseLike<{
            data: Record<string, unknown> | null;
            error: { message?: string; code?: string; status?: number } | null;
          }>;
        };
        order: (
          col: string,
          opts: { ascending: boolean },
        ) => PromiseLike<{
          data: ReviewWithAuthor[] | null;
          error: { message?: string; code?: string; status?: number } | null;
        }>;
      };
    };
    insert: (values: Record<string, unknown>) => {
      select: (columns: string) => {
        single: () => PromiseLike<{
          data: ReviewWithAuthor | null;
          error: { message?: string; code?: string; status?: number } | null;
        }>;
      };
    };
    update: (values: Record<string, unknown>) => {
      eq: (col: string, val: string) => {
        eq: (col: string, val: string) => {
          select: (columns: string) => {
            single: () => PromiseLike<{
              data: ReviewWithAuthor | null;
              error: { message?: string; code?: string; status?: number } | null;
            }>;
          };
        };
      };
    };
    delete: () => {
      eq: (col: string, val: string) => {
        eq: (col: string, val: string) => PromiseLike<{
          error: { message?: string; code?: string; status?: number } | null;
        }>;
      };
    };
  };
  storage?: {
    from: (bucket: string) => {
      remove: (paths: string[]) => PromiseLike<{
        error: { message?: string } | null;
      }>;
    };
  };
}

export function calculateAverageRating(reviews: Array<{ rating: number }>): {
  averageRating: number | null;
  reviewCount: number;
} {
  if (reviews.length === 0) {
    return { averageRating: null, reviewCount: 0 };
  }
  const sum = reviews.reduce((acc, item) => acc + item.rating, 0);
  const averageRating = Math.round((sum / reviews.length) * 10) / 10;
  return { averageRating, reviewCount: reviews.length };
}

export async function listRecipeReviews(
  supabase: ReviewsSupabaseClient,
  recipeId: string,
): Promise<RecipeReviewsResult> {
  if (!isUuid(recipeId)) {
    throw new AuthAppError("Invalid recipe ID.", 400, "BAD_REQUEST");
  }

  const { data, error } = await supabase
    .from("reviews")
    .select(REVIEW_WITH_AUTHOR_SELECT)
    .eq("recipe_id", recipeId)
    .order("created_at", { ascending: false });

  if (error) {
    throw mapSupabaseAuthError(error);
  }

  const reviews = data ?? [];
  const { averageRating, reviewCount } = calculateAverageRating(reviews);

  return {
    reviews,
    averageRating,
    reviewCount,
  };
}

export async function createRecipeReview(
  supabase: ReviewsSupabaseClient,
  recipeId: string,
  authenticatedUserId: string,
  rawInput: unknown,
): Promise<ReviewWithAuthor> {
  if (!isUuid(recipeId)) {
    throw new AuthAppError("Invalid recipe ID.", 400, "BAD_REQUEST");
  }

  const { data: recipe, error: recipeError } = await supabase
    .from("recipes")
    .select("id, is_published")
    .eq("id", recipeId)
    .maybeSingle();

  if (recipeError) {
    throw mapSupabaseAuthError(recipeError);
  }
  if (!recipe || !recipe.is_published) {
    throw new AuthAppError("Published recipe not found.", 404, "NOT_FOUND");
  }

  const { data: existing, error: existingError } = await supabase
    .from("reviews")
    .select("id")
    .eq("recipe_id", recipeId)
    .eq("author_id", authenticatedUserId)
    .maybeSingle();

  if (existingError) {
    throw mapSupabaseAuthError(existingError);
  }
  if (existing) {
    throw new AuthAppError(
      "You have already reviewed this recipe. Update your existing review instead.",
      409,
      "CONFLICT",
    );
  }

  const validated = validateCreateReviewInput(rawInput, authenticatedUserId);

  const { data, error } = await supabase
    .from("reviews")
    .insert({
      recipe_id: recipeId,
      author_id: authenticatedUserId,
      rating: validated.rating,
      body: validated.body,
      image_url: validated.imageUrl,
      image_path: validated.imagePath,
    })
    .select(REVIEW_WITH_AUTHOR_SELECT)
    .single();

  if (error || !data) {
    throw mapSupabaseAuthError(
      error ?? { message: "Failed to submit review." },
    );
  }

  return data;
}

export async function updateReview(
  supabase: ReviewsSupabaseClient,
  reviewId: string,
  authenticatedUserId: string,
  rawInput: unknown,
): Promise<ReviewWithAuthor> {
  if (!isUuid(reviewId)) {
    throw new AuthAppError("Invalid review ID.", 400, "BAD_REQUEST");
  }

  const { data: existing, error: fetchError } = await supabase
    .from("reviews")
    .select("id, author_id")
    .eq("id", reviewId)
    .maybeSingle();

  if (fetchError) {
    throw mapSupabaseAuthError(fetchError);
  }
  if (!existing) {
    throw new AuthAppError("Review not found.", 404, "NOT_FOUND");
  }

  requireOwnership(
    (existing as Pick<ReviewRow, "author_id">).author_id,
    authenticatedUserId,
  );

  const validated = validateUpdateReviewInput(rawInput, authenticatedUserId);
  const updates: Record<string, unknown> = {};
  if (validated.rating !== undefined) updates.rating = validated.rating;
  if (validated.body !== undefined) updates.body = validated.body;
  if (validated.imageUrl !== undefined) updates.image_url = validated.imageUrl;
  if (validated.imagePath !== undefined) updates.image_path = validated.imagePath;

  const { data: updated, error: updateError } = await supabase
    .from("reviews")
    .update(updates)
    .eq("id", reviewId)
    .eq("author_id", authenticatedUserId)
    .select(REVIEW_WITH_AUTHOR_SELECT)
    .single();

  if (updateError || !updated) {
    throw mapSupabaseAuthError(
      updateError ?? { message: "Failed to update review." },
    );
  }

  return updated;
}

export async function deleteReview(
  supabase: ReviewsSupabaseClient,
  reviewId: string,
  authenticatedUserId: string,
): Promise<{ deletedId: string }> {
  if (!isUuid(reviewId)) {
    throw new AuthAppError("Invalid review ID.", 400, "BAD_REQUEST");
  }

  const { data: existing, error: fetchError } = await supabase
    .from("reviews")
    .select("id, author_id, image_path")
    .eq("id", reviewId)
    .maybeSingle();

  if (fetchError) {
    throw mapSupabaseAuthError(fetchError);
  }
  if (!existing) {
    throw new AuthAppError("Review not found.", 404, "NOT_FOUND");
  }

  const reviewRecord = existing as Pick<ReviewRow, "author_id" | "image_path">;
  requireOwnership(reviewRecord.author_id, authenticatedUserId);

  const { error: deleteError } = await supabase
    .from("reviews")
    .delete()
    .eq("id", reviewId)
    .eq("author_id", authenticatedUserId);

  if (deleteError) {
    throw mapSupabaseAuthError(deleteError);
  }

  if (reviewRecord.image_path && supabase.storage) {
    await supabase.storage
      .from(STORAGE_BUCKETS.REVIEW_IMAGES)
      .remove([reviewRecord.image_path]);
  }

  return { deletedId: reviewId };
}
