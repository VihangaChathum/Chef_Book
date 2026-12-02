import { AuthAppError, mapSupabaseAuthError } from "../auth/errors.ts";
import { isUuid } from "./validation.ts";

export interface RecipeLikesSummary {
  likeCount: number;
  likedByCurrentUser: boolean;
}

export interface LikesSupabaseClient {
  from: (table: "recipes" | "likes") => {
    select: (
      columns: string,
      options?: { count?: "exact"; head?: boolean },
    ) => {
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
      } & PromiseLike<{
        count: number | null;
        error: { message?: string; code?: string; status?: number } | null;
      }>;
    };
    insert: (values: { recipe_id: string; user_id: string }) => {
      select: (columns: string) => {
        single: () => PromiseLike<{
          data: Record<string, unknown> | null;
          error: { message?: string; code?: string; status?: number } | null;
        }>;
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
}

export async function getRecipeLikesSummary(
  supabase: LikesSupabaseClient,
  recipeId: string,
  authenticatedUserId?: string,
): Promise<RecipeLikesSummary> {
  if (!isUuid(recipeId)) {
    throw new AuthAppError("Invalid recipe ID.", 400, "BAD_REQUEST");
  }

  const { count, error: countError } = await supabase
    .from("likes")
    .select("*", { count: "exact", head: true })
    .eq("recipe_id", recipeId);

  if (countError) {
    throw mapSupabaseAuthError(countError);
  }

  let likedByCurrentUser = false;
  if (authenticatedUserId) {
    const { data: userLike, error: userLikeError } = await supabase
      .from("likes")
      .select("id")
      .eq("recipe_id", recipeId)
      .eq("user_id", authenticatedUserId)
      .maybeSingle();

    if (userLikeError) {
      throw mapSupabaseAuthError(userLikeError);
    }
    likedByCurrentUser = Boolean(userLike);
  }

  return {
    likeCount: count ?? 0,
    likedByCurrentUser,
  };
}

export async function likeRecipe(
  supabase: LikesSupabaseClient,
  recipeId: string,
  authenticatedUserId: string,
): Promise<RecipeLikesSummary> {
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
    .from("likes")
    .select("id")
    .eq("recipe_id", recipeId)
    .eq("user_id", authenticatedUserId)
    .maybeSingle();

  if (existingError) {
    throw mapSupabaseAuthError(existingError);
  }
  if (existing) {
    throw new AuthAppError(
      "You have already liked this recipe.",
      409,
      "CONFLICT",
    );
  }

  const { error: insertError } = await supabase
    .from("likes")
    .insert({ recipe_id: recipeId, user_id: authenticatedUserId })
    .select("id")
    .single();

  if (insertError) {
    throw mapSupabaseAuthError(insertError);
  }

  return getRecipeLikesSummary(supabase, recipeId, authenticatedUserId);
}

export async function unlikeRecipe(
  supabase: LikesSupabaseClient,
  recipeId: string,
  authenticatedUserId: string,
): Promise<RecipeLikesSummary> {
  if (!isUuid(recipeId)) {
    throw new AuthAppError("Invalid recipe ID.", 400, "BAD_REQUEST");
  }

  const { error } = await supabase
    .from("likes")
    .delete()
    .eq("recipe_id", recipeId)
    .eq("user_id", authenticatedUserId);

  if (error) {
    throw mapSupabaseAuthError(error);
  }

  return getRecipeLikesSummary(supabase, recipeId, authenticatedUserId);
}
