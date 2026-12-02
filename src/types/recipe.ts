export type RecipeDifficulty = "Easy" | "Medium" | "Chef's Touch";

export interface RecipeCategory {
  id: string;
  label: string;
  description: string;
  recipeCount: number;
}

export interface RecipePreview {
  id: string;
  title: string;
  summary: string;
  authorName: string;
  authorHandle: string;
  prepTimeMinutes: number;
  servings: number;
  difficulty: RecipeDifficulty;
  category: string;
  accentTone: "terracotta" | "sage" | "amber" | "espresso";
}
