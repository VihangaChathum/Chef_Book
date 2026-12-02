import { AuthAppError, mapSupabaseAuthError } from "../auth/errors.ts";
import { requireOwnership } from "../auth/guards.ts";
import type { CommentRow, CommentWithAuthor } from "../../types/database.ts";
import {
  isUuid,
  validateCommentInput,
  validateCommentUpdateInput,
} from "./validation.ts";

const COMMENT_WITH_AUTHOR_SELECT =
  "*, author:profiles(id, username, full_name, avatar_url)";

export interface CommentsSupabaseClient {
  from: (table: "recipes" | "comments") => {
    select: (columns: string) => {
      eq: (col: string, val: unknown) => {
        maybeSingle: () => PromiseLike<{
          data: Record<string, unknown> | null;
          error: { message?: string; code?: string; status?: number } | null;
        }>;
        order: (
          col: string,
          opts: { ascending: boolean },
        ) => PromiseLike<{
          data: CommentWithAuthor[] | null;
          error: { message?: string; code?: string; status?: number } | null;
        }>;
      };
    };
    insert: (values: Record<string, unknown>) => {
      select: (columns: string) => {
        single: () => PromiseLike<{
          data: CommentWithAuthor | null;
          error: { message?: string; code?: string; status?: number } | null;
        }>;
      };
    };
    update: (values: Record<string, unknown>) => {
      eq: (col: string, val: string) => {
        eq: (col: string, val: string) => {
          select: (columns: string) => {
            single: () => PromiseLike<{
              data: CommentWithAuthor | null;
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
}

async function ensurePublishedRecipeExists(
  supabase: CommentsSupabaseClient,
  recipeId: string,
) {
  if (!isUuid(recipeId)) {
    throw new AuthAppError("Invalid recipe ID.", 400, "BAD_REQUEST");
  }

  const { data, error } = await supabase
    .from("recipes")
    .select("id, is_published, author_id")
    .eq("id", recipeId)
    .maybeSingle();

  if (error) {
    throw mapSupabaseAuthError(error);
  }
  if (!data || !data.is_published) {
    throw new AuthAppError("Published recipe not found.", 404, "NOT_FOUND");
  }
}

export async function listRecipeComments(
  supabase: CommentsSupabaseClient,
  recipeId: string,
): Promise<CommentWithAuthor[]> {
  if (!isUuid(recipeId)) {
    throw new AuthAppError("Invalid recipe ID.", 400, "BAD_REQUEST");
  }

  const { data, error } = await supabase
    .from("comments")
    .select(COMMENT_WITH_AUTHOR_SELECT)
    .eq("recipe_id", recipeId)
    .order("created_at", { ascending: true });

  if (error) {
    throw mapSupabaseAuthError(error);
  }

  return data ?? [];
}

export async function createRecipeComment(
  supabase: CommentsSupabaseClient,
  recipeId: string,
  authenticatedUserId: string,
  rawInput: unknown,
): Promise<CommentWithAuthor> {
  await ensurePublishedRecipeExists(supabase, recipeId);
  const { content, parentId } = validateCommentInput(rawInput);

  if (parentId) {
    const { data: parent, error: parentError } = await supabase
      .from("comments")
      .select("id, recipe_id")
      .eq("id", parentId)
      .maybeSingle();

    if (parentError) {
      throw mapSupabaseAuthError(parentError);
    }
    if (!parent || parent.recipe_id !== recipeId) {
      throw new AuthAppError(
        "Parent comment does not belong to this recipe.",
        400,
        "BAD_REQUEST",
      );
    }
  }

  const { data, error } = await supabase
    .from("comments")
    .insert({
      recipe_id: recipeId,
      author_id: authenticatedUserId,
      parent_id: parentId,
      content,
    })
    .select(COMMENT_WITH_AUTHOR_SELECT)
    .single();

  if (error || !data) {
    throw mapSupabaseAuthError(
      error ?? { message: "Failed to create comment." },
    );
  }

  return data;
}

export async function updateComment(
  supabase: CommentsSupabaseClient,
  commentId: string,
  authenticatedUserId: string,
  rawInput: unknown,
): Promise<CommentWithAuthor> {
  if (!isUuid(commentId)) {
    throw new AuthAppError("Invalid comment ID.", 400, "BAD_REQUEST");
  }

  const { data: existing, error: fetchError } = await supabase
    .from("comments")
    .select("id, author_id")
    .eq("id", commentId)
    .maybeSingle();

  if (fetchError) {
    throw mapSupabaseAuthError(fetchError);
  }
  if (!existing) {
    throw new AuthAppError("Comment not found.", 404, "NOT_FOUND");
  }

  requireOwnership(
    (existing as Pick<CommentRow, "author_id">).author_id,
    authenticatedUserId,
  );

  const { content } = validateCommentUpdateInput(rawInput);

  const { data: updated, error: updateError } = await supabase
    .from("comments")
    .update({ content })
    .eq("id", commentId)
    .eq("author_id", authenticatedUserId)
    .select(COMMENT_WITH_AUTHOR_SELECT)
    .single();

  if (updateError || !updated) {
    throw mapSupabaseAuthError(
      updateError ?? { message: "Failed to update comment." },
    );
  }

  return updated;
}

export async function deleteComment(
  supabase: CommentsSupabaseClient,
  commentId: string,
  authenticatedUserId: string,
): Promise<{ deletedId: string }> {
  if (!isUuid(commentId)) {
    throw new AuthAppError("Invalid comment ID.", 400, "BAD_REQUEST");
  }

  const { data: existing, error: fetchError } = await supabase
    .from("comments")
    .select("id, author_id")
    .eq("id", commentId)
    .maybeSingle();

  if (fetchError) {
    throw mapSupabaseAuthError(fetchError);
  }
  if (!existing) {
    throw new AuthAppError("Comment not found.", 404, "NOT_FOUND");
  }

  requireOwnership(
    (existing as Pick<CommentRow, "author_id">).author_id,
    authenticatedUserId,
  );

  const { error: deleteError } = await supabase
    .from("comments")
    .delete()
    .eq("id", commentId)
    .eq("author_id", authenticatedUserId);

  if (deleteError) {
    throw mapSupabaseAuthError(deleteError);
  }

  return { deletedId: commentId };
}
