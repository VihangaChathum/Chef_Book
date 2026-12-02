import { RECIPE_CATEGORIES } from "@/lib/constants";
import { Badge, Card, CardContent, Container } from "@/components/ui";

/**
 * Responsive grid of culinary categories for browsing recipes.
 */
export function CategoryStrip() {
  return (
    <section id="categories" className="py-14 sm:py-18">
      <Container>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
              Browse by Mood
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-espresso sm:text-3xl">
              Explore Kitchen Categories
            </h2>
          </div>
          <p className="max-w-md text-sm text-charcoal">
            From quick weeknight bowls to weekend sourdough projects, find
            inspiration tailored to your table.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {RECIPE_CATEGORIES.map((category) => (
            <Card key={category.id} interactive className="h-full">
              <CardContent className="flex h-full flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-espresso">
                      {category.label}
                    </h3>
                    <Badge tone="neutral">{category.recipeCount} recipes</Badge>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal">
                    {category.description}
                  </p>
                </div>
                <div className="flex items-center text-xs font-semibold text-terracotta">
                  <span>Browse collection</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="ml-1.5 h-3.5 w-3.5"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" d="M5 12h14m-6-6 6 6-6 6" />
                  </svg>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
