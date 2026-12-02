import { AuthAppError } from "../auth/errors.ts";
import { createAiProvider, type AiProviderClient } from "./provider.ts";

export interface TagSuggestionInput {
  title: string;
  description?: string | null;
  ingredients?: unknown[];
}

export interface TagSuggestionResult {
  tags: string[];
  source: "ai_model" | "rule_based_fallback";
  requiresReview: true;
  warning?: string;
}

const KEYWORD_TAG_RULES: Array<{ tag: string; keywords: string[] }> = [
  { tag: "pasta", keywords: ["pasta", "spaghetti", "gnocchi", "penne", "noodle"] },
  { tag: "baking", keywords: ["bake", "baked", "sourdough", "focaccia", "bread", "flour", "oven"] },
  { tag: "plant-forward", keywords: ["chickpea", "tofu", "lentil", "broccoli", "spinach", "vegan"] },
  { tag: "quick-meal", keywords: ["15-minute", "20-minute", "quick", "easy", "skillet"] },
  { tag: "spicy", keywords: ["chili", "harissa", "jalapeno", "cayenne", "spicy", "sriracha"] },
  { tag: "soup-and-broth", keywords: ["soup", "broth", "stew", "ramen", "simmer"] },
  { tag: "breakfast", keywords: ["egg", "pancake", "oat", "brunch", "toast", "morning"] },
  { tag: "dessert", keywords: ["sugar", "chocolate", "cake", "cookie", "peach", "berry", "vanilla"] },
];

function normalizeTags(rawTags: string[]): string[] {
  const unique = new Set<string>();
  for (const tag of rawTags) {
    const clean = tag
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-\s]/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 30);
    if (clean.length >= 2) {
      unique.add(clean);
    }
    if (unique.size >= 6) break;
  }
  return Array.from(unique);
}

/**
 * Suggests relevant culinary tags for user review before saving.
 * Never persists tags automatically.
 */
export async function suggestRecipeTags(
  input: TagSuggestionInput,
  provider: AiProviderClient = createAiProvider(),
): Promise<TagSuggestionResult> {
  const title = input.title?.trim();
  if (!title || title.length < 3) {
    throw new AuthAppError(
      "Recipe title (at least 3 characters) is required to suggest tags.",
      400,
      "BAD_REQUEST",
    );
  }

  const ingredientsText = Array.isArray(input.ingredients)
    ? input.ingredients.map((i) => String(i)).join(", ")
    : "";

  if (provider.isConfigured) {
    try {
      const systemPrompt =
        "You are a culinary taxonomy assistant. Return ONLY a JSON array of 3 to 6 short lowercase hyphenated recipe tags (e.g. [\"weeknight-dinner\",\"garlic\",\"pasta\"]). No prose.";
      const userPrompt = `Title: ${title}\nDescription: ${input.description ?? ""}\nIngredients: ${ingredientsText}`;

      const raw = await provider.generateText(systemPrompt, userPrompt);
      const match = raw.match(/\[[\s\S]*\]/);
      if (match) {
        const parsed = JSON.parse(match[0]) as unknown;
        if (Array.isArray(parsed)) {
          const tags = normalizeTags(parsed.map(String));
          if (tags.length > 0) {
            return {
              tags,
              source: "ai_model",
              requiresReview: true,
            };
          }
        }
      }
    } catch {
      // Fall through to transparent rule-based fallback.
    }
  }

  const corpus = `${title} ${input.description ?? ""} ${ingredientsText}`.toLowerCase();
  const matchedTags = KEYWORD_TAG_RULES.filter((rule) =>
    rule.keywords.some((kw) => corpus.includes(kw)),
  ).map((rule) => rule.tag);

  return {
    tags: normalizeTags(matchedTags.length > 0 ? matchedTags : ["homemade"]),
    source: "rule_based_fallback",
    requiresReview: true,
    warning: provider.isConfigured
      ? "AI model was unreachable; generated rule-based tag suggestions for review."
      : "AI provider is not configured; generated rule-based tag suggestions for review.",
  };
}
