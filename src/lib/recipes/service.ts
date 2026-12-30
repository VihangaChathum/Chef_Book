import { AuthAppError, mapSupabaseAuthError } from "../auth/errors.ts";
import { requireOwnership } from "../auth/guards.ts";
import { STORAGE_BUCKETS } from "../supabase/storage.ts";
import type {
  RecipeInsert,
  RecipeRow,
  RecipeUpdate,
  RecipeWithAuthor,
} from "../../types/database.ts";
import {
  generateRecipeSlug,
  isUuid,
  validateCreateRecipeInput,
  validateUpdateRecipeInput,
  type RecipeListQuery,
  type RecipeSortOption,
} from "./validation.ts";

const RECIPE_WITH_AUTHOR_SELECT =
  "*, author:profiles(id, username, full_name, avatar_url)";

export interface PaginatedRecipesResult {
  recipes: RecipeWithAuthor[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface RecipeFilterQueryBuilder {
  eq: (col: string, val: unknown) => RecipeFilterQueryBuilder;
  gte: (col: string, val: number) => RecipeFilterQueryBuilder;
  lte: (col: string, val: number) => RecipeFilterQueryBuilder;
  or: (filters: string) => RecipeFilterQueryBuilder;
  order: (
    col: string,
    opts: { ascending: boolean; nullsFirst?: boolean },
  ) => RecipeFilterQueryBuilder;
  range: (
    from: number,
    to: number,
  ) => PromiseLike<{
    data: RecipeWithAuthor[] | null;
    count: number | null;
    error: { message?: string; code?: string; status?: number } | null;
  }>;
  maybeSingle: () => PromiseLike<{
    data: RecipeWithAuthor | null;
    error: { message?: string; code?: string; status?: number } | null;
  }>;
}

export interface RecipeSupabaseClient {
  from: (table: "recipes") => {
    select: (
      columns: string,
      options?: { count?: "exact" },
    ) => RecipeFilterQueryBuilder;
    insert: (values: RecipeInsert) => {
      select: (columns: string) => {
        single: () => PromiseLike<{
          data: RecipeRow | null;
          error: { message?: string; code?: string; status?: number } | null;
        }>;
      };
    };
    update: (values: RecipeUpdate) => {
      eq: (
        col: string,
        val: string,
      ) => {
        eq: (
          col: string,
          val: string,
        ) => {
          select: (columns: string) => {
            single: () => PromiseLike<{
              data: RecipeRow | null;
              error: { message?: string; code?: string; status?: number } | null;
            }>;
          };
        };
      };
    };
    delete: () => {
      eq: (
        col: string,
        val: string,
      ) => {
        eq: (
          col: string,
          val: string,
        ) => PromiseLike<{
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

function getSortConfig(sort: RecipeSortOption): {
  column: string;
  ascending: boolean;
} {
  switch (sort) {
    case "oldest":
      return { column: "created_at", ascending: true };
    case "prep_time_asc":
      return { column: "prep_time_minutes", ascending: true };
    case "prep_time_desc":
      return { column: "prep_time_minutes", ascending: false };
    case "cook_time_asc":
    case "cook_time_desc":
      return { column: "cook_time_minutes", ascending: sort === "cook_time_asc" };
    case "servings_asc":
    case "servings_desc":
      return { column: "servings", ascending: sort === "servings_asc" };
    case "title_desc":
      return { column: "title", ascending: false };
    case "title_asc":
      return { column: "title", ascending: true };
    case "newest":
    default:
      return { column: "created_at", ascending: false };
  }
}

export async function createRecipe(
  supabase: RecipeSupabaseClient,
  authenticatedUserId: string,
  rawInput: unknown,
): Promise<RecipeRow> {
  const validated = validateCreateRecipeInput(rawInput, authenticatedUserId);

  const payload: RecipeInsert = {
    author_id: authenticatedUserId,
    title: validated.title,
    slug: generateRecipeSlug(validated.title),
    description: validated.description,
    category: validated.category,
    ingredients: validated.ingredients,
    instructions: validated.instructions,
    prep_time_minutes: validated.prepTimeMinutes,
    cook_time_minutes: validated.cookTimeMinutes,
    servings: validated.servings,
    difficulty: validated.difficulty,
    image_url: validated.imageUrl,
    image_path: validated.imagePath,
    is_published: validated.isPublished,
  };

  const { data, error } = await supabase
    .from("recipes")
    .insert(payload)
    .select("*")
    .single();

  if (error || !data) {
    throw mapSupabaseAuthError(
      error ?? { message: "Failed to create recipe." },
    );
  }

  return data;
}

export async function listRecipes(
  supabase: RecipeSupabaseClient,
  query: RecipeListQuery,
  authenticatedUserId?: string,
): Promise<PaginatedRecipesResult> {
  let builder = supabase
    .from("recipes")
    .select(RECIPE_WITH_AUTHOR_SELECT, { count: "exact" });

  const viewingOwnDrafts =
    query.includeDrafts &&
    Boolean(query.authorId) &&
    query.authorId === authenticatedUserId;

  if (!viewingOwnDrafts) {
    builder = builder.eq("is_published", true);
  }

  if (query.authorId) {
    builder = builder.eq("author_id", query.authorId);
  }
  if (query.category) {
    builder = builder.eq("category", query.category);
  }
  if (query.difficulty) {
    builder = builder.eq("difficulty", query.difficulty);
  }
  if (query.minServings !== undefined) {
    builder = builder.gte("servings", query.minServings);
  }
  if (query.maxPrepTime !== undefined) {
    builder = builder.lte("prep_time_minutes", query.maxPrepTime);
  }
  if (query.maxCookTime !== undefined) {
    builder = builder.lte("cook_time_minutes", query.maxCookTime);
  }
  if (query.q) {
    builder = builder.or(
      `title.ilike.%${query.q}%,description.ilike.%${query.q}%`,
    );
  }

  const { column, ascending } = getSortConfig(query.sort);
  // Equal times, titles and timestamps must keep their order across pages.
  builder = builder
    .order(column, { ascending, nullsFirst: false })
    .order("id", { ascending: true });

  const from = (query.page - 1) * query.limit;
  const to = from + query.limit - 1;

  const { data, count, error } = await builder.range(from, to);

  if (error) {
    throw mapSupabaseAuthError(error);
  }

  const total = count ?? 0;
  return {
    recipes: data ?? [],
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
}

export async function getRecipeByIdentifier(
  supabase: RecipeSupabaseClient,
  identifier: string,
  authenticatedUserId?: string,
): Promise<RecipeWithAuthor> {
  const column = isUuid(identifier) ? "id" : "slug";

  const { data, error } = await supabase
    .from("recipes")
    .select(RECIPE_WITH_AUTHOR_SELECT)
    .eq(column, identifier)
    .maybeSingle();

  if (error) {
    throw mapSupabaseAuthError(error);
  }

  if (!data || (!data.is_published && data.author_id !== authenticatedUserId)) {
    throw new AuthAppError("Recipe not found.", 404, "NOT_FOUND");
  }

  return data;
}

export async function updateRecipe(
  supabase: RecipeSupabaseClient,
  recipeId: string,
  authenticatedUserId: string,
  rawInput: unknown,
): Promise<RecipeRow> {
  if (!isUuid(recipeId)) {
    throw new AuthAppError("Invalid recipe ID.", 400, "BAD_REQUEST");
  }

  const { data: existing, error: fetchError } = await supabase
    .from("recipes")
    .select("*")
    .eq("id", recipeId)
    .maybeSingle();

  if (fetchError) {
    throw mapSupabaseAuthError(fetchError);
  }
  if (!existing) {
    throw new AuthAppError("Recipe not found.", 404, "NOT_FOUND");
  }

  requireOwnership(existing.author_id, authenticatedUserId);

  const validated = validateUpdateRecipeInput(rawInput, authenticatedUserId);
  const updates: RecipeUpdate = {};
  if (validated.title !== undefined) updates.title = validated.title;
  if (validated.description !== undefined) {
    updates.description = validated.description;
  }
  if (validated.category !== undefined) updates.category = validated.category;
  if (validated.ingredients !== undefined) {
    updates.ingredients = validated.ingredients;
  }
  if (validated.instructions !== undefined) {
    updates.instructions = validated.instructions;
  }
  if (validated.prepTimeMinutes !== undefined) {
    updates.prep_time_minutes = validated.prepTimeMinutes;
  }
  if (validated.cookTimeMinutes !== undefined) {
    updates.cook_time_minutes = validated.cookTimeMinutes;
  }
  if (validated.servings !== undefined) updates.servings = validated.servings;
  if (validated.difficulty !== undefined) {
    updates.difficulty = validated.difficulty;
  }
  if (validated.imageUrl !== undefined) updates.image_url = validated.imageUrl;
  if (validated.imagePath !== undefined) {
    updates.image_path = validated.imagePath;
  }
  if (validated.isPublished !== undefined) {
    updates.is_published = validated.isPublished;
  }

  const { data: updated, error: updateError } = await supabase
    .from("recipes")
    .update(updates)
    .eq("id", recipeId)
    .eq("author_id", authenticatedUserId)
    .select("*")
    .single();

  if (updateError || !updated) {
    throw mapSupabaseAuthError(
      updateError ?? { message: "Failed to update recipe." },
    );
  }

  return updated;
}

export async function deleteRecipe(
  supabase: RecipeSupabaseClient,
  recipeId: string,
  authenticatedUserId: string,
): Promise<{ deletedId: string }> {
  if (!isUuid(recipeId)) {
    throw new AuthAppError("Invalid recipe ID.", 400, "BAD_REQUEST");
  }

  const { data: existing, error: fetchError } = await supabase
    .from("recipes")
    .select("*")
    .eq("id", recipeId)
    .maybeSingle();

  if (fetchError) {
    throw mapSupabaseAuthError(fetchError);
  }
  if (!existing) {
    throw new AuthAppError("Recipe not found.", 404, "NOT_FOUND");
  }

  requireOwnership(existing.author_id, authenticatedUserId);

  const { error: deleteError } = await supabase
    .from("recipes")
    .delete()
    .eq("id", recipeId)
    .eq("author_id", authenticatedUserId);

  if (deleteError) {
    throw mapSupabaseAuthError(deleteError);
  }

  if (existing.image_path && supabase.storage) {
    await supabase.storage
      .from(STORAGE_BUCKETS.RECIPE_IMAGES)
      .remove([existing.image_path]);
  }

  return { deletedId: recipeId };
}
