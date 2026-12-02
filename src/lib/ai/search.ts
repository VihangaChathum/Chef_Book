import { AuthAppError, mapSupabaseAuthError } from "../auth/errors.ts";
import { requireOwnership } from "../auth/guards.ts";
import type {
  RecipeDifficulty,
  RecipeMatchRow,
  RecipeRow,
} from "../../types/database.ts";
import { createAiProvider, type AiProviderClient } from "./provider.ts";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
    update: (values: Record<string, unknown>) => {
      eq: (col: string, val: string) => {
        eq: (col: string, val: string) => PromiseLike<{
          error: { message?: string; code?: string; status?: number } | null;
        }>;
      };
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

/**
 * Serializes only non-PII culinary recipe fields for embedding generation.
 */
export function buildRecipeEmbeddingText(recipe: {
  title: string;
  description?: string | null;
  category?: string;
  ingredients?: unknown;
}): string {
  const parts = [
    `Title: ${recipe.title}`,
    recipe.category ? `Category: ${recipe.category}` : "",
    recipe.description ? `Description: ${recipe.description}` : "",
  ];

  if (Array.isArray(recipe.ingredients) && recipe.ingredients.length > 0) {
    const ingText = recipe.ingredients
      .map((item) => (typeof item === "string" ? item : JSON.stringify(item)))
      .join(", ");
    parts.push(`Ingredients: ${ingText}`);
  }

  return parts.filter(Boolean).join("\n");
}

export function formatPgVector(vector: number[]): string {
  return `[${vector.join(",")}]`;
}

/**
 * Generates and stores a pgvector embedding for a recipe owned by the user.
 */
export async function generateAndStoreRecipeEmbedding(
  supabase: AiRecipeSupabaseClient,
  recipeId: string,
  authenticatedUserId: string,
  provider: AiProviderClient = createAiProvider(),
): Promise<{ recipeId: string; dimensions: number }> {
  if (!UUID_REGEX.test(recipeId)) {
    throw new AuthAppError("Invalid recipe ID.", 400, "BAD_REQUEST");
  }

  const { data: recipe, error: fetchError } = await supabase
    .from("recipes")
    .select("id, author_id, title, description, category, ingredients")
    .eq("id", recipeId)
    .maybeSingle();

  if (fetchError) throw mapSupabaseAuthError(fetchError);
  if (!recipe) throw new AuthAppError("Recipe not found.", 404, "NOT_FOUND");

  requireOwnership(String(recipe.author_id), authenticatedUserId);

  const text = buildRecipeEmbeddingText({
    title: String(recipe.title),
    description: (recipe.description as string | null) ?? null,
    category: (recipe.category as string) ?? undefined,
    ingredients: recipe.ingredients,
  });

  const vector = await provider.embedText(text);

  const { error: updateError } = await supabase
    .from("recipes")
    .update({ embedding: formatPgVector(vector) })
    .eq("id", recipeId)
    .eq("author_id", authenticatedUserId);

  if (updateError) throw mapSupabaseAuthError(updateError);

  return { recipeId, dimensions: vector.length };
}

/**
 * Performs natural-language semantic recipe search via pgvector, combining
 * category, difficulty, and maxPrepTime filters. Falls back transparently to
 * keyword filtering when the AI provider is not configured or unreachable.
 */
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
      // Fall through to keyword fallback when embedding service is unreachable.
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
