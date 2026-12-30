import Link from "next/link";
import { Card, CardContent, CardFooter } from "@/components/ui";
import { RECIPE_CATEGORIES } from "@/lib/recipes/validation";
import type { RecipeDifficulty, RecipeWithAuthor } from "@/types/database";

export interface RecipeCardProps {
  recipe: RecipeWithAuthor;
  showEditAction?: boolean;
  compact?: boolean;
}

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

export function RecipeCard({ recipe, showEditAction = false, compact = false }: RecipeCardProps) {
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

  if (compact) {
    return (
      <div className="flex items-center gap-4 border-b border-sand py-4">
        <Link
          href={`/recipes/${recipe.id}`}
          className="min-w-0 flex-1 rounded-md hover:text-terracotta"
        >
          <h3 className="break-words font-display text-lg font-bold">{recipe.title}</h3>
          <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-charcoal">
            {!recipe.is_published && <strong>Draft</strong>}
            <span>{getCategoryLabel(recipe.category)}</span>
            <span>{DIFFICULTY_LABEL[recipe.difficulty]}</span>
            {recipe.servings !== null && <span>Serves {recipe.servings}</span>}
            {recipe.cook_time_minutes !== null && <span>Cook {recipe.cook_time_minutes} min</span>}
            <span>By {authorName}</span>
          </p>
        </Link>
        {showEditAction && (
          <Link
            href={`/recipes/${recipe.id}/edit`}
            aria-label={`Edit ${recipe.title}`}
            className="text-sm font-semibold text-terracotta hover:underline"
          >
            Edit
          </Link>
        )}
      </div>
    );
  }

  return (
    <Card interactive className="flex h-full flex-col overflow-hidden">
      <Link
        href={`/recipes/${recipe.id}`}
        className="group block h-48 overflow-hidden bg-gradient-to-br from-terracotta-soft via-cream-dark to-sage-soft"
      >
        {recipe.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={recipe.image_url}
            alt={recipe.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-6 text-center">
            <span className="font-display text-lg font-semibold text-espresso/60">
              {recipe.title}
            </span>
          </div>
        )}
      </Link>

      <CardContent className="flex flex-1 flex-col justify-between gap-3">
        <div>
          <p className="mb-1 text-xs font-medium text-charcoal">
            <span className="capitalize">{getCategoryLabel(recipe.category)}</span>
            {" · "}
            {DIFFICULTY_LABEL[recipe.difficulty]}
            {!recipe.is_published && " · Draft"}
          </p>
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
          {recipe.prep_time_minutes !== null && recipe.cook_time_minutes !== null && (
            <span>{totalMinutes} min total</span>
          )}
          {recipe.prep_time_minutes !== null && (
            <span>Prep {recipe.prep_time_minutes}m</span>
          )}
          {recipe.cook_time_minutes !== null && (
            <span>Cook {recipe.cook_time_minutes}m</span>
          )}
          {recipe.servings !== null && (
            <span>{recipe.servings} {recipe.servings === 1 ? "serving" : "servings"}</span>
          )}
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
