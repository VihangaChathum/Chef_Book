"use client";

import { useState, type FormEvent } from "react";
import { Alert, Badge, Button, Card, CardContent, Input } from "@/components/ui";

export function IngredientAssistantSection() {
  const [ingredientsText, setIngredientsText] = useState("");
  const [dietaryNotes, setDietaryNotes] = useState("");
  const [result, setResult] = useState<{
    suggestionsText: string;
    disclaimer: string;
  } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isGenerating) return;

    setErrorMessage(null);
    setResult(null);

    const parsed = ingredientsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (parsed.length === 0) {
      setErrorMessage("Enter at least one ingredient separated by commas.");
      return;
    }

    setIsGenerating(true);
    try {
      const res = await fetch("/api/ai/assistant/ingredients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ingredients: parsed,
          dietaryNotes: dietaryNotes.trim() || undefined,
        }),
      });

      const payload = (await res.json()) as {
        suggestionsText?: string;
        disclaimer?: string;
        error?: string;
      };

      if (res.status === 401) {
        setErrorMessage(
          "Please log in to use the AI ingredient assistant.",
        );
        return;
      }

      if (!res.ok || !payload.suggestionsText) {
        setErrorMessage(
          payload.error ??
            "AI assistant is currently unavailable. Check your AI provider configuration.",
        );
        return;
      }

      setResult({
        suggestionsText: payload.suggestionsText,
        disclaimer:
          payload.disclaimer ??
          "AI-generated ideas only — not verified user recipes or nutritional advice.",
      });
    } catch {
      setErrorMessage("Network error while contacting the AI assistant.");
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-5 p-6 sm:p-8">
        <div>
          <Badge tone="amber" className="mb-2">
            AI Culinary Assistant
          </Badge>
          <h2 className="font-display text-2xl font-bold text-espresso">
            Ingredient-Based Recipe Ideas
          </h2>
          <p className="mt-1 text-sm text-charcoal">
            Enter ingredients you have on hand to brainstorm dish ideas.
            Generated suggestions are clearly separated from verified community
            recipes.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            name="ingredients"
            label="Available ingredients (comma-separated)"
            placeholder="e.g., chickpeas, cherry tomatoes, garlic, lemon"
            value={ingredientsText}
            onChange={(e) => setIngredientsText(e.target.value)}
            disabled={isGenerating}
          />

          <Input
            name="dietaryNotes"
            label="Dietary notes (optional)"
            placeholder="e.g., vegetarian, dairy-free"
            value={dietaryNotes}
            onChange={(e) => setDietaryNotes(e.target.value)}
            disabled={isGenerating}
          />

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="secondary"
              size="md"
              isLoading={isGenerating}
            >
              {isGenerating ? "Brainstorming..." : "Suggest Dish Ideas"}
            </Button>
          </div>
        </form>

        {errorMessage && <Alert tone="error">{errorMessage}</Alert>}

        {result && (
          <div className="space-y-3 rounded-2xl border border-amber/30 bg-amber-soft/40 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge tone="amber">AI-Generated Suggestion</Badge>
              <span className="text-xs text-stone">{result.disclaimer}</span>
            </div>
            <div className="whitespace-pre-line text-sm leading-relaxed text-espresso">
              {result.suggestionsText}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
