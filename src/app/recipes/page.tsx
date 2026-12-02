import type { Metadata } from "next";
import { RecipeDiscoveryView } from "@/components/recipes/RecipeDiscoveryView";

export const metadata: Metadata = {
  title: "Discover Recipes",
};

export default function RecipesPage() {
  return <RecipeDiscoveryView />;
}
