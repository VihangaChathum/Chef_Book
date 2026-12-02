import { AuthAppError, mapSupabaseAuthError } from "../auth/errors.ts";
import type {
  RecipeDifficulty,
  RecipeMatchRow,
  RecipeRow,
} from "../../types/database.ts";
import { createAiProvider, type AiProviderClient } from "./provider.ts";

export interface SemanticSearchParams {
  query: string;
  category?: string;
  difficulty?: RecipeDifficulty;
  maxPrepTime?: number;
  limit?: number;
}

export interface SemanticSearchResult {
  mode: "semantic_pgvector" | "keyword_fallback";
  aiConfigured: boolean;
  warning?: string;
  recipes: Array<RecipeRow & { similarity?: number }>;
}

export interface AiRecipeSupabaseClient {
  from: (table: "recipes" | "likes") => {
    select: (columns: string) => {
      eq: (col: string, val: unknown) => {
        maybeSingle: () => PromiseLike<{
          data: Record<string, unknown> | null;
          error: { message?: string; code?: string; status?: number } | null;
        }>;
        order: (
          col: string,
          opts: { ascending: boolean },
        ) => {
          limit: (n: number) => PromiseLike<{
            data: RecipeRow[] | null;
            error: { message?: string; code?: string; status?: number } | null;
          }>;
        };
        limit: (n: number) => PromiseLike<{
          data: Array<{ recipe_id: string }> | null;
          error: { message?: string; code?: string; status?: number } | null;
        }>;
      };
      in: (col: string, vals: string[]) => PromiseLike<{
        data: RecipeRow[] | null;
        error: { message?: string; code?: string; status?: number } | null;
      }>;
    };
  };
  rpc: (
    fn: "match_recipes",
    args: {
      query_embedding: string;
      match_threshold?: number;
      match_count?: number;
      filter_category?: string | null;
      filter_difficulty?: string | null;
      filter_max_prep_time?: number | null;
    },
  ) => PromiseLike<{
    data: RecipeMatchRow[] | null;
    error: { message?: string; code?: string; status?: number } | null;
  }>;
}

export function formatPgVector(vector: number[]): string {
  return `[${vector.join(",")}]`;
}

export async function semanticSearchRecipes(
  supabase: AiRecipeSupabaseClient,
  params: SemanticSearchParams,
  provider: AiProviderClient = createAiProvider(),
): Promise<SemanticSearchResult> {
  const queryText = params.query.trim();
  if (!queryText) {
    throw new AuthAppError("Search query is required.", 400, "BAD_REQUEST");
  }

  const limit =
    params.limit && Number.isInteger(params.limit)
      ? Math.min(Math.max(params.limit, 1), 50)
      : 12;

  if (provider.isConfigured) {
    try {
      const vector = await provider.embedText(queryText);
      const { data, error } = await supabase.rpc("match_recipes", {
        query_embedding: formatPgVector(vector),
        match_threshold: 0.2,
        match_count: limit,
        filter_category: params.category?.trim().toLowerCase() || null,
        filter_difficulty: params.difficulty || null,
        filter_max_prep_time: params.maxPrepTime ?? null,
      });

      if (error) throw mapSupabaseAuthError(error);

      return {
        mode: "semantic_pgvector",
        aiConfigured: true,
        recipes: data ?? [],
      };
    } catch (err) {
      if (err instanceof AuthAppError && err.code !== "SERVICE_UNAVAILABLE") {
        throw err;
      }
    }
  }

  const { data: published, error: listError } = await supabase
    .from("recipes")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(50);

  if (listError) throw mapSupabaseAuthError(listError);

  const terms = queryText.toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = (published ?? [])
    .filter((recipe) => {
      if (params.category && recipe.category !== params.category.toLowerCase()) {
        return false;
      }
      if (params.difficulty && recipe.difficulty !== params.difficulty) {
        return false;
      }
      if (
        params.maxPrepTime !== undefined &&
        (recipe.prep_time_minutes === null ||
          recipe.prep_time_minutes > params.maxPrepTime)
      ) {
        return false;
      }
      const haystack = `${recipe.title} ${recipe.description ?? ""} ${recipe.category}`.toLowerCase();
      return terms.some((t) => haystack.includes(t));
    })
    .slice(0, limit);

  return {
    mode: "keyword_fallback",
    aiConfigured: provider.isConfigured,
    warning: provider.isConfigured
      ? "AI embedding service was unreachable; used keyword fallback."
      : "AI provider is not configured; used keyword fallback.",
    recipes: filtered,
  };
}
