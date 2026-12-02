import type { Metadata } from "next";
import { EditRecipeWorkspace } from "@/components/recipes/EditRecipeWorkspace";

export const metadata: Metadata = {
  title: "Edit Recipe",
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditRecipePage({ params }: PageProps) {
  const { id } = await params;
  return <EditRecipeWorkspace recipeId={id} />;
}
