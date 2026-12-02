"use client";

import { useState } from "react";
import { Alert, Badge, Button } from "@/components/ui";

export interface TagSuggestionWidgetProps {
  title: string;
  description?: string;
  ingredients?: string[];
  selectedTags: string[];
  onChangeTags: (tags: string[]) => void;
}

export function TagSuggestionWidget({
  title,
  description,
  ingredients,
  selectedTags,
  onChangeTags,
}: TagSuggestionWidgetProps) {
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);
  const [source, setSource] = useState<
    "ai_model" | "rule_based_fallback" | null
  >(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSuggestTags() {
    if (isLoading) return;
    setErrorMessage(null);
    setWarning(null);

    if (title.trim().length < 3) {
      setErrorMessage(
        "Enter a recipe title (at least 3 characters) to generate tag suggestions.",
      );
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/ai/tags/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description?.trim() || undefined,
          ingredients: ingredients?.filter(Boolean) ?? [],
        }),
      });

      const payload = (await res.json()) as {
        tags?: string[];
        source?: "ai_model" | "rule_based_fallback";
        warning?: string;
        error?: string;
      };

      if (res.status === 401) {
        setErrorMessage("Please log in to use automatic tag suggestions.");
        return;
      }

      if (!res.ok) {
        setErrorMessage(payload.error ?? "Unable to suggest tags.");
        return;
      }

      const fresh = (payload.tags ?? []).filter(
        (t) => !selectedTags.includes(t),
      );
      setSuggestedTags(fresh);
      setSource(payload.source ?? null);
      setWarning(payload.warning ?? null);
    } catch {
      setErrorMessage("Network error while fetching tag suggestions.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleAccept(tag: string) {
    if (!selectedTags.includes(tag)) {
      onChangeTags([...selectedTags, tag]);
    }
    setSuggestedTags((prev) => prev.filter((t) => t !== tag));
  }

  function handleReject(tag: string) {
    setSuggestedTags((prev) => prev.filter((t) => t !== tag));
  }

  return (
    <div className="space-y-4 rounded-2xl border border-sand bg-cream/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-espresso">
            Automatic Tag Suggestions
          </p>
          <p className="text-xs text-stone">
            Review suggested tags and accept or reject them before saving.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          isLoading={isLoading}
          onClick={handleSuggestTags}
        >
          {isLoading ? "Suggesting..." : "Suggest Tags"}
        </Button>
      </div>

      {errorMessage && <Alert tone="error">{errorMessage}</Alert>}
      {warning && <Alert tone="info">{warning}</Alert>}

      {suggestedTags.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone">
              Suggested for review
            </span>
            {source && (
              <Badge tone={source === "ai_model" ? "sage" : "neutral"}>
                {source === "ai_model" ? "AI Suggested" : "Rule-Based Fallback"}
              </Badge>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {suggestedTags.map((tag) => (
              <div
                key={tag}
                className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-surface px-3 py-1 text-xs font-medium text-espresso"
              >
                <span>#{tag}</span>
                <button
                  type="button"
                  aria-label={`Accept tag ${tag}`}
                  onClick={() => handleAccept(tag)}
                  className="rounded-full bg-sage-soft px-1.5 py-0.5 text-[11px] font-bold text-sage-dark hover:bg-sage hover:text-white cursor-pointer"
                >
                  Accept
                </button>
                <button
                  type="button"
                  aria-label={`Reject tag ${tag}`}
                  onClick={() => handleReject(tag)}
                  className="rounded-full bg-danger-soft px-1.5 py-0.5 text-[11px] font-bold text-danger hover:bg-danger hover:text-white cursor-pointer"
                >
                  Reject
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-stone">
          Accepted recipe tags ({selectedTags.length})
        </span>
        {selectedTags.length === 0 ? (
          <p className="mt-1 text-xs text-stone">No tags accepted yet.</p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {selectedTags.map((tag) => (
              <Badge key={tag} tone="terracotta" className="gap-1.5">
                <span>#{tag}</span>
                <button
                  type="button"
                  aria-label={`Remove tag ${tag}`}
                  onClick={() =>
                    onChangeTags(selectedTags.filter((t) => t !== tag))
                  }
                  className="font-bold hover:opacity-70 cursor-pointer"
                >
                  &times;
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
