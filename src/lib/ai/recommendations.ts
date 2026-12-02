import { mapSupabaseAuthError } from "../auth/errors.ts";
import type { RecipeRow } from "../../types/database.ts";
import { formatPgVector, type AiRecipeSupabaseClient } from "./search.ts";

export interface RecommendationsResult {
  mode: "personalized_pgvector" | "fallback_popular";
  reason: string;
  recipes: Array<RecipeRow & { similarity?: number }>;
}

export function parseEmbedding(raw: unknown): number[] | null {
  if (Array.isArray(raw) && raw.every((n) => typeof n === "number")) {
    return raw;
  }
  if (typeof raw === "string" && raw.startsWith("[") && raw.endsWith("]")) {
    const parsed = raw
      .slice(1, -1)
      .split(",")
      .map((part) => Number(part.trim()));
    if (parsed.length > 0 && parsed.every((n) => Number.isFinite(n))) {
      return parsed;
    }
  }
  return null;
}

export function averageEmbeddings(vectors: number[][]): number[] | null {
  if (vectors.length === 0) return null;
  const dim = vectors[0]?.length ?? 0;
  if (dim === 0) return null;

  const sum = new Array<number>(dim).fill(0);
  let validCount = 0;

  for (const vec of vectors) {
    if (vec.length !== dim) continue;
    for (let i = 0; i < dim; i++) {
      sum[i] += vec[i] ?? 0;
    }
    validCount += 1;
  }

  if (validCount === 0) return null;
  return sum.map((val) => val / validCount);
}

/**
 * Recommends recipes using the user's liked recipe embeddings via pgvector,
 * falling back to recent published recipes when insufficient history exists.
 */
export async function recommendRecipesForUser(
  supabase: AiRecipeSupabaseClient,
  authenticatedUserId?: string,
  limit = 8,
): Promise<RecommendationsResult> {
  const safeLimit = Math.min(Math.max(limit, 1), 24);

  if (authenticatedUserId) {
    const { data: likedRows, error: likesError } = await supabase
      .from("likes")
      .select("recipe_id")
      .eq("user_id", authenticatedUserId)
      .limit(20);

    if (likesError) throw mapSupabaseAuthError(likesError);

    const likedIds = (likedRows ?? []).map((r) => r.recipe_id);
    if (likedIds.length > 0) {
      const { data: likedRecipes, error: recipesError } = await supabase
        .from("recipes")
        .select("*")
        .in("id", likedIds);

      if (recipesError) throw mapSupabaseAuthError(recipesError);

      const vectors = (likedRecipes ?? [])
        .map((r) => parseEmbedding(r.embedding))
        .filter((v): v is number[] => v !== null);

      const userProfileVector = averageEmbeddings(vectors);
      if (userProfileVector) {
        const { data: matches, error: rpcError } = await supabase.rpc(
          "match_recipes",
          {
            query_embedding: formatPgVector(userProfileVector),
            match_threshold: 0.15,
            match_count: safeLimit + likedIds.length,
          },
        );

        if (!rpcError && matches) {
          const likedSet = new Set(likedIds);
          const freshMatches = matches
            .filter((m) => !likedSet.has(m.id))
            .slice(0, safeLimit);

          if (freshMatches.length > 0) {
            return {
              mode: "personalized_pgvector",
              reason: `Personalized from ${vectors.length} liked recipe embedding(s).`,
              recipes: freshMatches,
            };
          }
        }
      }
    }
  }

  const { data: fallbackRows, error: fallbackError } = await supabase
    .from("recipes")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(safeLimit);

  if (fallbackError) throw mapSupabaseAuthError(fallbackError);

  return {
    mode: "fallback_popular",
    reason: authenticatedUserId
      ? "Insufficient liked recipe embeddings; showing recent published recipes."
      : "Unauthenticated visitor; showing recent published recipes.",
    recipes: fallbackRows ?? [],
  };
}
