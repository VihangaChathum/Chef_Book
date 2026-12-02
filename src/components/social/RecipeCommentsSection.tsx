"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Alert, Button, Card, CardContent } from "@/components/ui";
import type { CommentWithAuthor } from "@/types/database";

export interface RecipeCommentsSectionProps {
  recipeId: string;
  currentUserId: string | null;
}

export function RecipeCommentsSection({
  recipeId,
  currentUserId,
}: RecipeCommentsSectionProps) {
  const [comments, setComments] = useState<CommentWithAuthor[]>([]);
  const [newContent, setNewContent] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyCommentId, setBusyCommentId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadComments() {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/recipes/${recipeId}/comments`, {
          cache: "no-store",
        });
        const payload = (await res.json()) as {
          comments?: CommentWithAuthor[];
          error?: string;
        };
        if (!res.ok) {
          if (active) setErrorMessage(payload.error ?? "Failed to load comments.");
          return;
        }
        if (active) setComments(payload.comments ?? []);
      } catch {
        if (active) setErrorMessage("Network error while loading comments.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadComments();
    return () => {
      active = false;
    };
  }, [recipeId]);

  async function handleCreateComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmed = newContent.trim();
    if (!trimmed) {
      setErrorMessage("Please write a comment before posting.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/recipes/${recipeId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });

      const payload = (await res.json()) as {
        comment?: CommentWithAuthor;
        error?: string;
      };

      if (!res.ok || !payload.comment) {
        setErrorMessage(payload.error ?? "Unable to post comment.");
        return;
      }

      setComments((prev) => [...prev, payload.comment as CommentWithAuthor]);
      setNewContent("");
      setSuccessMessage("Comment posted.");
    } catch {
      setErrorMessage("Network error while posting comment.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSaveEdit(commentId: string) {
    if (busyCommentId) return;
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmed = editingContent.trim();
    if (!trimmed) {
      setErrorMessage("Comment cannot be empty.");
      return;
    }

    setBusyCommentId(commentId);
    try {
      const res = await fetch(`/api/comments/${commentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });

      const payload = (await res.json()) as {
        comment?: CommentWithAuthor;
        error?: string;
      };

      if (!res.ok || !payload.comment) {
        setErrorMessage(payload.error ?? "Unable to update comment.");
        return;
      }

      setComments((prev) =>
        prev.map((c) => (c.id === commentId ? (payload.comment as CommentWithAuthor) : c)),
      );
      setEditingId(null);
      setEditingContent("");
      setSuccessMessage("Comment updated.");
    } catch {
      setErrorMessage("Network error while updating comment.");
    } finally {
      setBusyCommentId(null);
    }
  }

  async function handleDelete(commentId: string) {
    if (busyCommentId) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    setBusyCommentId(commentId);

    try {
      const res = await fetch(`/api/comments/${commentId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const payload = (await res.json()) as { error?: string };
        setErrorMessage(payload.error ?? "Unable to delete comment.");
        return;
      }

      setComments((prev) => prev.filter((c) => c.id !== commentId));
      setSuccessMessage("Comment deleted.");
    } catch {
      setErrorMessage("Network error while deleting comment.");
    } finally {
      setBusyCommentId(null);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-6 p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-espresso">
            Comments ({comments.length})
          </h2>
        </div>

        {errorMessage && <Alert tone="error">{errorMessage}</Alert>}
        {successMessage && <Alert tone="success">{successMessage}</Alert>}

        {currentUserId ? (
          <form onSubmit={handleCreateComment} className="space-y-3">
            <label htmlFor="new-comment" className="sr-only">
              Add a comment
            </label>
            <textarea
              id="new-comment"
              rows={3}
              placeholder="Ask a question or share how this recipe turned out..."
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-sand bg-cream/40 px-4 py-3 text-sm text-espresso placeholder:text-stone focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20 disabled:opacity-70"
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isSubmitting}
              >
                {isSubmitting ? "Posting..." : "Post Comment"}
              </Button>
            </div>
          </form>
        ) : (
          <Alert tone="info">
            Log in to leave a comment or reply on this recipe.
          </Alert>
        )}

        {isLoading ? (
          <div className="space-y-3">
            <div className="h-16 animate-pulse rounded-xl bg-cream-dark" />
            <div className="h-16 animate-pulse rounded-xl bg-cream-dark" />
          </div>
        ) : comments.length === 0 ? (
          <p className="py-4 text-center text-sm text-stone">
            No comments yet. Be the first to share a note!
          </p>
        ) : (
          <ul className="space-y-4">
            {comments.map((comment) => {
              const isOwn = currentUserId === comment.author_id;
              const authorLabel =
                comment.author?.full_name ||
                comment.author?.username ||
                "Chef_Book Cook";
              const isEditing = editingId === comment.id;
              const isBusy = busyCommentId === comment.id;

              return (
                <li
                  key={comment.id}
                  className="rounded-xl border border-sand/80 bg-cream/30 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-espresso">
                        {authorLabel}
                      </span>
                      {comment.author?.username && (
                        <span className="text-xs text-stone">
                          @{comment.author.username}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-stone">
                      {new Date(comment.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {isEditing ? (
                    <div className="mt-3 space-y-2.5">
                      <textarea
                        rows={2}
                        value={editingContent}
                        onChange={(e) => setEditingContent(e.target.value)}
                        disabled={isBusy}
                        className="w-full rounded-xl border border-sand bg-surface px-3 py-2 text-sm text-espresso focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => {
                            setEditingId(null);
                            setEditingContent("");
                          }}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          isLoading={isBusy}
                          onClick={() => handleSaveEdit(comment.id)}
                        >
                          Save
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 text-sm leading-relaxed text-charcoal">
                      {comment.content}
                    </p>
                  )}

                  {isOwn && !isEditing && (
                    <div className="mt-3 flex items-center gap-3 text-xs font-medium">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setEditingId(comment.id);
                          setEditingContent(comment.content);
                        }}
                        className="text-charcoal hover:text-terracotta cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(comment.id)}
                        className="text-danger hover:underline cursor-pointer"
                      >
                        {isBusy ? "Deleting..." : "Delete"}
                      </button>
                    </div>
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
