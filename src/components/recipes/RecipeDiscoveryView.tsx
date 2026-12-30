"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Alert, Button, Container } from "@/components/ui";
import type { RecipeWithAuthor } from "@/types/database";
import { parseRecipeListQuery } from "@/lib/recipes/validation";
import { RecipeCard } from "./RecipeCard";
import { RecipeFilters, type RecipeFilterValues } from "./RecipeFilters";
import { RecipePagination } from "./RecipePagination";

const DEFAULT_FILTERS: RecipeFilterValues = {
  q: "",
  category: "",
  difficulty: "",
  maxPrepTime: "",
  maxCookTime: "",
  minServings: "",
  sort: "newest",
};

interface DiscoveryResponse {
  recipes: RecipeWithAuthor[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  error?: string;
}

export function RecipeDiscoveryView() {
  const searchParams = useSearchParams();
  const { filters, page } = useMemo(() => {
    const params = new URLSearchParams(searchParams);
    try {
      const query = parseRecipeListQuery(params);
      const filters: RecipeFilterValues = {
        q: params.get("q") ?? "",
        category: query.category ?? "",
        difficulty: query.difficulty ?? "",
        maxPrepTime: query.maxPrepTime?.toString() ?? "",
        maxCookTime: query.maxCookTime?.toString() ?? "",
        minServings: query.minServings?.toString() ?? "",
        sort: query.sort,
      };
      return { filters, page: query.page };
    } catch {
      return { filters: DEFAULT_FILTERS, page: 1 };
    }
  }, [searchParams]);
  const [recipes, setRecipes] = useState<RecipeWithAuthor[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [retry, setRetry] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadRecipes = useCallback(async (signal: AbortSignal) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "12",
        sort: filters.sort,
      });

      if (filters.q.trim()) params.set("q", filters.q.trim());
      if (filters.category) params.set("category", filters.category);
      if (filters.difficulty) params.set("difficulty", filters.difficulty);
      if (filters.minServings) params.set("minServings", filters.minServings);
      if (filters.maxCookTime) params.set("maxCookTime", filters.maxCookTime);
      if (filters.maxPrepTime) params.set("maxPrepTime", filters.maxPrepTime);

      const response = await fetch(`/api/recipes?${params.toString()}`, {
        cache: "no-store",
        signal,
      });
      const payload = (await response.json()) as DiscoveryResponse;

      if (signal.aborted) return;
      if (!response.ok) {
        setErrorMessage(payload.error ?? "Unable to load recipes right now.");
        return;
      }

      setRecipes(payload.recipes ?? []);
      setPagination(
        payload.pagination ?? { page: 1, limit: 12, total: 0, totalPages: 1 },
      );
    } catch {
      if (!signal.aborted) setErrorMessage("Network error while loading recipes.");
    } finally {
      if (!signal.aborted) setIsLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => void loadRecipes(controller.signal), 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadRecipes, retry]);

  function handleFilterChange(next: RecipeFilterValues) {
    const url = new URL(window.location.href);
    url.searchParams.delete("page");
    for (const [key, value] of Object.entries(next)) {
      if (value && !(key === "sort" && value === "newest")) {
        url.searchParams.set(key, value);
      } else {
        url.searchParams.delete(key);
      }
    }
    window.history.replaceState(null, "", url);
  }

  function changePage(next: number) {
    const url = new URL(window.location.href);
    if (next === 1) url.searchParams.delete("page");
    else url.searchParams.set("page", String(next));
    window.history.pushState(null, "", url);
  }

  return (
    <section className="py-10 sm:py-14">
      <Container className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
              Community Cookbook
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
              Discover Recipes
            </h1>
            <p className="mt-2 text-sm text-charcoal sm:text-base">
              Find dishes by keyword, category, difficulty, time, or serving size.
            </p>
          </div>
          <Link href="/recipes/new">
            <Button variant="primary" size="md">
              + Create Recipe
            </Button>
          </Link>
        </div>

        <RecipeFilters
          values={filters}
          onChange={handleFilterChange}
          onReset={() => handleFilterChange(DEFAULT_FILTERS)}
        />

        <p role="status" className="text-sm text-charcoal">
          {isLoading
            ? "Searching recipes…"
            : !errorMessage && `${pagination.total} recipe${pagination.total === 1 ? "" : "s"} found`}
        </p>

        {errorMessage ? (
          <Alert tone="error">
            {errorMessage}
            <Button className="ml-3" size="sm" variant="outline" onClick={() => setRetry(retry + 1)}>
              Try again
            </Button>
          </Alert>
        ) : isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-2xl border border-sand bg-cream-dark/60"
              />
            ))}
          </div>
        ) : recipes.length === 0 ? (
          <div className="rounded-3xl border border-sand bg-surface px-6 py-14 text-center">
            <h2 className="font-display text-xl font-bold text-espresso">
              No recipes matched your search
            </h2>
            <p className="mt-2 text-sm text-charcoal">
              Try broadening your filters or be the first to share a dish in
              this category.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => handleFilterChange(DEFAULT_FILTERS)}
              >
                Reset Filters
              </Button>
              <Link href="/recipes/new">
                <Button variant="primary" size="md">
                  Create Recipe
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {recipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>

            <RecipePagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={changePage}
            />
          </>
        )}
      </Container>
    </section>
  );
}
