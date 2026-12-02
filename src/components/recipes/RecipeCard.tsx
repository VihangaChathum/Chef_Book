import Link from "next/link";
import { Badge, Card, CardContent, CardFooter } from "@/components/ui";
import { RECIPE_CATEGORIES } from "@/lib/recipes/validation";
import type { RecipeDifficulty, RecipeWithAuthor } from "@/types/database";

export interface RecipeCardProps {
  recipe: RecipeWithAuthor;
  showEditAction?: boolean;
}

const DIFFICULTY_TONE: Record<RecipeDifficulty, "sage" | "amber" | "terracotta"> = {
  easy: "sage",
  medium: "amber",
  hard: "terracotta",
};

const DIFFICULTY_LABEL: Record<RecipeDifficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

function getCategoryLabel(slug: string): string {
  return (
    RECIPE_CATEGORIES.find((c) => c.value === slug)?.label ??
    slug.replace(/-/g, " ")
  );
}

export function RecipeCard({ recipe, showEditAction = false }: RecipeCardProps) {
  const totalMinutes =
    (recipe.prep_time_minutes ?? 0) + (recipe.cook_time_minutes ?? 0);
  const authorName =
    recipe.author?.full_name || recipe.author?.username || "Chef_Book Cook";
  const authorHandle = recipe.author?.username
    ? `@${recipe.author.username}`
    : "";
  const initials = authorName
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Card interactive className="flex h-full flex-col overflow-hidden">
      <Link
        href={`/recipes/${recipe.id}`}
        className="group relative block h-48 overflow-hidden bg-gradient-to-br from-terracotta-soft via-cream-dark to-sage-soft"
      >
        {recipe.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={recipe.image_url}
            alt={recipe.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-6 text-center">
            <span className="font-display text-lg font-semibold text-espresso/60">
              {recipe.title}
            </span>
          </div>
        )}

        <div className="absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-1.5">
          <Badge tone="neutral" className="bg-surface/90 capitalize backdrop-blur-sm">
            {getCategoryLabel(recipe.category)}
          </Badge>
          <div className="flex items-center gap-1.5">
            {!recipe.is_published && (
              <Badge tone="amber" className="bg-amber-soft/95">
                Draft
              </Badge>
            )}
            <Badge tone={DIFFICULTY_TONE[recipe.difficulty]}>
              {DIFFICULTY_LABEL[recipe.difficulty]}
            </Badge>
          </div>
        </div>
      </Link>

      <CardContent className="flex flex-1 flex-col justify-between gap-3">
        <div>
          <Link href={`/recipes/${recipe.id}`}>
            <h3 className="font-display text-lg font-bold leading-snug text-espresso transition-colors hover:text-terracotta">
              {recipe.title}
            </h3>
          </Link>
          {recipe.description && (
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-charcoal">
              {recipe.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-stone">
          {totalMinutes > 0 && <span>{totalMinutes} min total</span>}
          {recipe.prep_time_minutes !== null && (
            <span>Prep {recipe.prep_time_minutes}m</span>
          )}
          {recipe.servings !== null && <span>{recipe.servings} servings</span>}
        </div>
      </CardContent>

      <CardFooter>
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cream-dark text-[11px] font-bold text-espresso">
            {initials}
          </span>
          <div className="leading-tight">
            <p className="text-xs font-semibold text-espresso">{authorName}</p>
            {authorHandle && (
              <p className="text-[11px] text-stone">{authorHandle}</p>
            )}
          </div>
        </div>

        {showEditAction ? (
          <Link
            href={`/recipes/${recipe.id}/edit`}
            className="text-xs font-semibold text-terracotta hover:underline"
          >
            Edit
          </Link>
        ) : (
          <Link
            href={`/recipes/${recipe.id}`}
            className="text-xs font-semibold text-terracotta hover:underline"
          >
            View recipe
          </Link>
        )}
      </CardFooter>
    </Card>
  );
}
