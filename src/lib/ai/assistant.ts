import { AuthAppError } from "../auth/errors.ts";
import { createAiProvider, type AiProviderClient } from "./provider.ts";

export interface IngredientAssistantInput {
  ingredients: string[];
  dietaryNotes?: string;
}

export interface IngredientAssistantResult {
  generated: true;
  source: "ai_model";
  disclaimer: string;
  suggestionsText: string;
}

/**
 * Generates ingredient-based recipe ideas using the configured AI model.
 * Explicitly forbids inventing nutritional facts and returns 503 if AI is
 * unconfigured or unreachable.
 */
export async function suggestRecipesFromIngredients(
  input: IngredientAssistantInput,
  provider: AiProviderClient = createAiProvider(),
): Promise<IngredientAssistantResult> {
  const cleanIngredients = Array.isArray(input.ingredients)
    ? input.ingredients.map((i) => String(i).trim()).filter(Boolean)
    : [];

  if (cleanIngredients.length === 0) {
    throw new AuthAppError(
      "Provide at least one ingredient.",
      400,
      "BAD_REQUEST",
    );
  }

  if (cleanIngredients.length > 25) {
    throw new AuthAppError(
      "Provide 25 or fewer ingredients.",
      400,
      "BAD_REQUEST",
    );
  }

  const systemPrompt = [
    "You are a helpful culinary assistant for Chef_Book.",
    "Suggest 2 to 3 practical dish ideas using the provided ingredients.",
    "Do NOT invent or state specific nutritional numbers (calories, protein, carbs, vitamins) unless directly verified.",
    "Keep suggestions concise, safe, and clearly formatted.",
  ].join(" ");

  const userPrompt = [
    `Available ingredients: ${cleanIngredients.join(", ")}`,
    input.dietaryNotes?.trim()
      ? `Dietary notes: ${input.dietaryNotes.trim().slice(0, 200)}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const suggestionsText = await provider.generateText(systemPrompt, userPrompt);

  return {
    generated: true,
    source: "ai_model",
    disclaimer:
      "AI-generated recipe ideas only — not verified nutritional or food-safety advice.",
    suggestionsText,
  };
}
