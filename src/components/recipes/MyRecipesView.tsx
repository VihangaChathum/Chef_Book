"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Container } from "@/components/ui";
import type { RecipeWithAuthor } from "@/types/database";
import { RecipeCard } from "./RecipeCard";
import { RecipePagination } from "./RecipePagination";

export function MyRecipesView() {
  const router = useRouter();
  const [recipes, setRecipes] = useState<RecipeWithAuthor[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadMyRecipes() {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const meRes = await fetch("/api/auth/me", { cache: "no-store" });
        if (meRes.status === 401) {
          router.replace("/login?redirectTo=/my-recipes");
          return;
        }
        const mePayload = (await meRes.json()) as {
          user?: { id: string };
          error?: string;
        };
        if (!meRes.ok || !mePayload.user?.id) {
          if (active) {
            setErrorMessage(mePayload.error ?? "Unable to verify your session.");
          }
          return;
        }

        const listRes = await fetch(
          `/api/recipes/user/${mePayload.user.id}?includeDrafts=true&page=${page}&limit=12`,
          { cache: "no-store" },
        );
        const listPayload = (await listRes.json()) as {
          recipes?: RecipeWithAuthor[];
          pagination?: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
          };
          error?: string;
        };

        if (!listRes.ok) {
          if (active) {
            setErrorMessage(listPayload.error ?? "Unable to load your recipes.");
          }
          return;
        }

        if (active) {
          setRecipes(listPayload.recipes ?? []);
          setPagination(
            listPayload.pagination ?? {
              page: 1,
              limit: 12,
              total: 0,
              totalPages: 1,
            },
          );
        }
      } catch {
        if (active) {
          setErrorMessage("Network error while loading your recipes.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadMyRecipes();
    return () => {
      active = false;
    };
  }, [page, router]);

  return (
    <section className="py-10 sm:py-14">
      <Container className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sage-dark">
              Personal Kitchen
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
              My Recipes
            </h1>
            <p className="mt-2 text-sm text-charcoal sm:text-base">
              Manage your published dishes and private drafts.
            </p>
          </div>
          <Link href="/recipes/new">
            <Button variant="primary" size="md">
              + New Recipe
            </Button>
          </Link>
        </div>

        <p role="status" className="sr-only">
          {isLoading ? "Loading your recipes" : !errorMessage && `${pagination.total} recipes in your cookbook`}
        </p>

        {errorMessage ? (
          <Alert tone="error">{errorMessage}</Alert>
        ) : isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-2xl border border-sand bg-cream-dark/60"
              />
            ))}
          </div>
        ) : recipes.length === 0 ? (
          <div className="rounded-3xl border border-sand bg-surface px-6 py-14 text-center">
            <h2 className="font-display text-xl font-bold text-espresso">
              You haven&apos;t created any recipes yet
            </h2>
            <p className="mt-2 text-sm text-charcoal">
              Start your digital cookbook by publishing your first recipe.
            </p>
            <div className="mt-6">
              <Link href="/recipes/new">
                <Button variant="primary" size="md">
                  Create Your First Recipe
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {recipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} showEditAction />
              ))}
            </div>

            <RecipePagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={setPage}
            />
          </>
        )}
      </Container>
    </section>
  );
}
