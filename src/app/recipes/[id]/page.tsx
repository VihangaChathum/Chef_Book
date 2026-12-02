import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { RecipeDetailView } from "@/components/recipes/RecipeDetailView";
import { RecipeSocialPanel } from "@/components/social";

export const metadata: Metadata = {
  title: "Recipe Details",
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function RecipeDetailPage({ params }: PageProps) {
  const { id } = await params;
  return (
    <>
      <RecipeDetailView recipeId={id} />
      <section className="pb-14">
        <Container size="md">
          <RecipeSocialPanel recipeId={id} />
        </Container>
      </section>
    </>
  );
}
