import type { Metadata } from "next";
import { RecipeDetailView } from "@/components/recipes/RecipeDetailView";

export const metadata: Metadata = {
  title: "Recipe Details",
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function RecipeDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <RecipeDetailView recipeId={id} />;
}
