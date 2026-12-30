import type { RecipeRow } from "../../types/database.ts";

type RecipeSummary = Pick<RecipeRow,
  "title" | "description" | "servings" | "prep_time_minutes" | "cook_time_minutes" | "difficulty"
>;

export function recipeText(
  recipe: RecipeSummary,
  author: string,
  ingredients: string[],
  instructions: string[],
): string {
  const lines = [recipe.title, "By " + author];
  if (recipe.description) lines.push("", recipe.description);
  lines.push("", "Difficulty: " + recipe.difficulty);
  if (recipe.servings !== null) lines.push("Servings: " + recipe.servings);
  if (recipe.prep_time_minutes !== null) lines.push("Prep: " + recipe.prep_time_minutes + " min");
  if (recipe.cook_time_minutes !== null) lines.push("Cook: " + recipe.cook_time_minutes + " min");

  lines.push("", "Ingredients", ...ingredients.map((item) => "- " + item));
  lines.push("", "Instructions", ...instructions.map((step, i) => (i + 1) + ". " + step));
  return lines.join("\n") + "\n";
}
