import type { RecipePreview } from "@/types/recipe";
import { cn } from "@/lib/cn";
import { Card, CardContent, CardFooter } from "@/components/ui";

export interface RecipeCardProps {
  recipe: RecipePreview;
}

const COVER_TONES: Record<RecipePreview["accentTone"], string> = {
  terracotta: "from-terracotta-soft via-cream-dark to-amber-soft",
  sage: "from-sage-soft via-cream to-cream-dark",
  amber: "from-amber-soft via-cream to-terracotta-soft",
  espresso: "from-cream-dark via-sand/60 to-sage-soft",
};

/**
 * Reusable recipe preview card displaying dish summary, timing, and author.
 */
export function RecipeCard({ recipe }: RecipeCardProps) {
  const initials = recipe.authorName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Card interactive className="flex h-full flex-col overflow-hidden">
      {/* Stylized Editorial Cover Placeholder */}
      <div
        className={cn(
          "flex h-40 flex-col justify-between bg-gradient-to-br p-4",
          COVER_TONES[recipe.accentTone],
        )}
      >
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-espresso">
          <span>{recipe.category}</span>
          <span>{recipe.difficulty}</span>
        </div>

        <div className="flex items-center gap-3 text-xs font-medium text-espresso/80">
          <span className="inline-flex items-center gap-1">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-3.5 w-3.5 text-terracotta"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path strokeLinecap="round" d="M12 7v5l3 2" />
            </svg>
            {recipe.prepTimeMinutes}m
          </span>
          <span>{recipe.servings} servings</span>
        </div>
      </div>

      <CardContent className="flex-1">
        <h3 className="font-display text-lg font-bold leading-snug text-espresso">
          {recipe.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-charcoal">
          {recipe.summary}
        </p>
      </CardContent>

      <CardFooter>
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cream-dark text-[11px] font-bold text-espresso">
            {initials}
          </span>
          <div className="leading-tight">
            <p className="text-xs font-semibold text-espresso">
              {recipe.authorName}
            </p>
            <p className="text-[11px] text-stone">{recipe.authorHandle}</p>
          </div>
        </div>
        <span className="text-xs font-semibold text-terracotta">
          Read recipe
        </span>
      </CardFooter>
    </Card>
  );
}
