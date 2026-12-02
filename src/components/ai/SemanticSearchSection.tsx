"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Alert, Badge, Button, Card, CardContent, Input } from "@/components/ui";
import type { RecipeDifficulty, RecipeRow } from "@/types/database";

type SearchRecipeItem = RecipeRow & { similarity?: number };

interface SemanticSearchApiResponse {
  mode: "semantic_pgvector" | "keyword_fallback";
  aiConfigured: boolean;
  warning?: string;
  recipes: SearchRecipeItem[];
  error?: string;
}

const SELECT_CLASSES =
  "h-11 w-full rounded-xl border border-sand bg-surface px-3.5 text-sm text-espresso focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20";

export function SemanticSearchSection() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState<RecipeDifficulty | "">("");
  const [maxPrepTime, setMaxPrepTime] = useState("");

  const [results, setResults] = useState<SearchRecipeItem[] | null>(null);
  const [searchMeta, setSearchMeta] = useState<{
    mode: "semantic_pgvector" | "keyword_fallback";
    warning?: string;
  } | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSearching) return;

    setErrorMessage(null);
    const trimmed = query.trim();
    if (!trimmed) {
      setErrorMessage("Enter a natural-language description or craving to search.");
      return;
    }

    setIsSearching(true);
    try {
      const res = await fetch("/api/ai/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: trimmed,
          category: category || undefined,
          difficulty: difficulty || undefined,
          maxPrepTime: maxPrepTime ? Number(maxPrepTime) : undefined,
          limit: 12,
        }),
      });

      const payload = (await res.json()) as SemanticSearchApiResponse;
      if (!res.ok) {
        setErrorMessage(payload.error ?? "Unable to run recipe search.");
        return;
      }

      setResults(payload.recipes ?? []);
      setSearchMeta({ mode: payload.mode, warning: payload.warning });
    } catch {
      setErrorMessage("Network error while searching recipes.");
    } finally {
      setIsSearching(false);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-5 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <Badge tone="terracotta" className="mb-2">
              Natural Language Search
            </Badge>
            <h2 className="font-display text-2xl font-bold text-espresso">
              AI-Powered Recipe Search
            </h2>
            <p className="mt-1 text-sm text-charcoal">
              Describe what you&apos;re craving—for example,{" "}
              <span className="italic">
                &ldquo;warm spicy chickpea dinner under 30 minutes&rdquo;
              </span>
              .
            </p>
          </div>
          {searchMeta && (
            <Badge
              tone={
                searchMeta.mode === "semantic_pgvector" ? "sage" : "neutral"
              }
            >
              {searchMeta.mode === "semantic_pgvector"
                ? "Semantic pgvector Match"
                : "Keyword Fallback"}
            </Badge>
          )}
        </div>

        <form onSubmit={handleSearch} className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              name="semanticQuery"
              type="search"
              placeholder="Describe flavors, mood, or ingredients..."
              aria-label="Natural language recipe search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={isSearching}
            />
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSearching}
              className="shrink-0"
            >
              {isSearching ? "Searching..." : "Search"}
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              aria-label="Filter search by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={isSearching}
              className={SELECT_CLASSES}
            >
              <option value="">All categories</option>
              <option value="weeknight-dinners">Weeknight Dinners</option>
              <option value="artisan-baking">Artisan Baking</option>
              <option value="plant-forward">Plant-Forward</option>
              <option value="global-street-food">Global Street Food</option>
              <option value="slow-simmered">Slow &amp; Simmered</option>
              <option value="morning-table">Morning Table</option>
            </select>

            <select
              aria-label="Filter search by difficulty"
              value={difficulty}
              onChange={(e) =>
                setDifficulty(e.target.value as RecipeDifficulty | "")
              }
              disabled={isSearching}
              className={SELECT_CLASSES}
            >
              <option value="">Any difficulty</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>

            <select
              aria-label="Filter search by preparation time"
              value={maxPrepTime}
              onChange={(e) => setMaxPrepTime(e.target.value)}
              disabled={isSearching}
              className={SELECT_CLASSES}
            >
              <option value="">Any prep time</option>
              <option value="15">Up to 15 min</option>
              <option value="30">Up to 30 min</option>
              <option value="45">Up to 45 min</option>
              <option value="60">Up to 60 min</option>
            </select>
          </div>
        </form>

        {errorMessage && <Alert tone="error">{errorMessage}</Alert>}
        {searchMeta?.warning && <Alert tone="info">{searchMeta.warning}</Alert>}

        {isSearching && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-44 animate-pulse rounded-2xl border border-sand bg-cream-dark/60"
              />
            ))}
          </div>
        )}

        {!isSearching && results !== null && results.length === 0 && (
          <div className="rounded-2xl border border-sand bg-cream/50 px-6 py-10 text-center">
            <p className="font-display text-lg font-bold text-espresso">
              No matching recipes found
            </p>
            <p className="mt-1 text-sm text-charcoal">
              Try a broader description or clear your category/prep-time
              filters.
            </p>
          </div>
        )}

        {!isSearching && results !== null && results.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((recipe) => (
              <Link
                key={recipe.id}
                href={`/recipes/${recipe.id}`}
                className="flex flex-col justify-between rounded-2xl border border-sand bg-cream/30 p-4 transition-colors hover:border-terracotta/50 hover:bg-surface"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="neutral" className="capitalize">
                      {recipe.category.replace(/-/g, " ")}
                    </Badge>
                    {typeof recipe.similarity === "number" && (
                      <Badge tone="sage">
                        {Math.round(recipe.similarity * 100)}% match
                      </Badge>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-espresso">
                    {recipe.title}
                  </h3>
                  {recipe.description && (
                    <p className="mt-1.5 line-clamp-2 text-sm text-charcoal">
                      {recipe.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between text-xs font-medium text-stone">
                  <span className="capitalize">{recipe.difficulty}</span>
                  <span>
                    {recipe.prep_time_minutes !== null
                      ? `${recipe.prep_time_minutes}m prep`
                      : "View recipe"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
