import { Suspense } from "react";
import type { Metadata } from "next";
import { RecipeDiscoveryView } from "@/components/recipes/RecipeDiscoveryView";

export const metadata: Metadata = {
  title: "Discover Recipes",
};

export default function RecipesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12">
          <div className="h-96 animate-pulse rounded-2xl bg-cream-dark" />
        </div>
      }
    >
      <RecipeDiscoveryView />
    </Suspense>
  );
}
