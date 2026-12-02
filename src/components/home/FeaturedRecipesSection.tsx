import Link from "next/link";
import { FEATURED_RECIPES } from "@/lib/constants";
import { Button, Container } from "@/components/ui";
import { RecipeCard } from "./RecipeCard";

/**
 * Showcase grid of featured community recipes.
 */
export function FeaturedRecipesSection() {
  return (
    <section
      id="featured-recipes"
      className="border-y border-sand/70 bg-cream-dark/30 py-14 sm:py-18"
    >
      <Container>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sage-dark">
              Fresh from the Community
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-espresso sm:text-3xl">
              Featured Recipes
            </h2>
          </div>
          <Link href="/recipes">
            <Button variant="outline" size="sm">
              View All Recipes
            </Button>
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_RECIPES.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      </Container>
    </section>
  );
}
