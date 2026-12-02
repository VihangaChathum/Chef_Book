import assert from "node:assert/strict";
import test from "node:test";
import { AuthAppError } from "../src/lib/auth/errors.ts";
import { suggestRecipesFromIngredients } from "../src/lib/ai/assistant.ts";
import { getPublicAiStatus } from "../src/lib/ai/config.ts";
import type { AiProviderClient } from "../src/lib/ai/provider.ts";
import {
  averageEmbeddings,
  recommendRecipesForUser,
} from "../src/lib/ai/recommendations.ts";
import {
  buildRecipeEmbeddingText,
  generateAndStoreRecipeEmbedding,
  semanticSearchRecipes,
  type AiRecipeSupabaseClient,
} from "../src/lib/ai/search.ts";
import { suggestRecipeTags } from "../src/lib/ai/tagging.ts";
import type { RecipeRow } from "../src/types/database.ts";

const OWNER_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_USER_ID = "22222222-2222-4222-8222-222222222222";
const RECIPE_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const RECIPE_ID_2 = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

const sampleRecipe: RecipeRow = {
  id: RECIPE_ID,
  author_id: OWNER_ID,
  title: "Spicy Harissa Chickpeas",
  slug: "spicy-harissa-chickpeas-abc123",
  description: "Quick plant-forward skillet dinner.",
  category: "plant-forward",
  ingredients: ["chickpeas", "harissa", "garlic"],
  instructions: ["Roast chickpeas"],
  prep_time_minutes: 15,
  cook_time_minutes: 20,
  servings: 4,
  difficulty: "easy",
  image_url: null,
  image_path: null,
  is_published: true,
  embedding: [0.1, 0.2, 0.3],
  created_at: "2026-12-02T00:00:00Z",
  updated_at: "2026-12-02T00:00:00Z",
};

const configuredProvider: AiProviderClient = {
  isConfigured: true,
  embedText: async () => [0.1, 0.2, 0.3],
  generateText: async () => '["spicy", "plant-forward", "quick-meal"]',
};

const unconfiguredProvider: AiProviderClient = {
  isConfigured: false,
  embedText: async () => {
    throw new AuthAppError(
      "AI embedding service is not configured.",
      503,
      "SERVICE_UNAVAILABLE",
    );
  },
  generateText: async () => {
    throw new AuthAppError(
      "AI generation service is not configured.",
      503,
      "SERVICE_UNAVAILABLE",
    );
  },
};

function createMockSupabase(options?: {
  likedIds?: string[];
  publishedRows?: RecipeRow[];
  rpcRows?: Array<RecipeRow & { similarity: number }>;
  onUpdateEmbedding?: (val: unknown) => void;
}): AiRecipeSupabaseClient {
  return {
    from: (table) => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: sampleRecipe as unknown as Record<string, unknown>,
            error: null,
          }),
          order: () => ({
            limit: async () => ({
              data: options?.publishedRows ?? [sampleRecipe],
              error: null,
            }),
          }),
          limit: async () => ({
            data: (options?.likedIds ?? []).map((id) => ({ recipe_id: id })),
            error: null,
          }),
        }),
        in: async () => ({
          data: table === "recipes" ? [sampleRecipe] : [],
          error: null,
        }),
      }),
      update: (values) => {
        options?.onUpdateEmbedding?.(values.embedding);
        return {
          eq: () => ({
            eq: async () => ({ error: null }),
          }),
        };
      },
    }),
    rpc: async () => ({
      data: options?.rpcRows ?? [{ ...sampleRecipe, id: RECIPE_ID_2, similarity: 0.91 }],
      error: null,
    }),
  };
}

test("getPublicAiStatus reports configuration state without exposing API key", () => {
  const unconfigured = getPublicAiStatus({ AI_PROVIDER: "none" });
  assert.equal(unconfigured.configured, false);
  assert.equal("apiKey" in unconfigured, false);

  const ollama = getPublicAiStatus({
    AI_PROVIDER: "ollama",
    AI_BASE_URL: "http://localhost:11434",
  });
  assert.equal(ollama.configured, true);
  assert.equal(ollama.provider, "ollama");

  const hosted = getPublicAiStatus({
    AI_PROVIDER: "openai_compatible",
    AI_BASE_URL: "https://api.example.com",
    AI_API_KEY: "secret-key",
  });
  assert.equal(hosted.configured, true);
  assert.equal("apiKey" in hosted, false);
});

test("buildRecipeEmbeddingText includes culinary fields only", () => {
  const text = buildRecipeEmbeddingText(sampleRecipe);
  assert.match(text, /Title: Spicy Harissa Chickpeas/);
  assert.match(text, /Category: plant-forward/);
  assert.match(text, /Ingredients: chickpeas, harissa, garlic/);
});

test("generateAndStoreRecipeEmbedding enforces ownership and stores vector", async () => {
  let storedEmbedding = "";
  const client = createMockSupabase({
    onUpdateEmbedding: (val) => {
      storedEmbedding = String(val);
    },
  });

  await assert.rejects(
    () =>
      generateAndStoreRecipeEmbedding(
        client,
        RECIPE_ID,
        OTHER_USER_ID,
        configuredProvider,
      ),
    (err: unknown) => err instanceof AuthAppError && err.status === 403,
  );

  const result = await generateAndStoreRecipeEmbedding(
    client,
    RECIPE_ID,
    OWNER_ID,
    configuredProvider,
  );
  assert.equal(result.dimensions, 3);
  assert.equal(storedEmbedding, "[0.1,0.2,0.3]");
});

test("semanticSearchRecipes uses pgvector when configured and falls back cleanly when unconfigured", async () => {
  const client = createMockSupabase();

  const semantic = await semanticSearchRecipes(
    client,
    { query: "quick spicy chickpea dinner", category: "plant-forward" },
    configuredProvider,
  );
  assert.equal(semantic.mode, "semantic_pgvector");
  assert.equal(semantic.aiConfigured, true);
  assert.equal(semantic.recipes.length, 1);

  const fallback = await semanticSearchRecipes(
    client,
    { query: "chickpeas", category: "plant-forward", maxPrepTime: 20 },
    unconfiguredProvider,
  );
  assert.equal(fallback.mode, "keyword_fallback");
  assert.equal(fallback.aiConfigured, false);
  assert.equal(fallback.recipes.length, 1);
});

test("recommendRecipesForUser personalizes with liked embeddings and falls back when empty", async () => {
  assert.deepEqual(averageEmbeddings([[1, 2], [3, 4]]), [2, 3]);

  const personalizedClient = createMockSupabase({ likedIds: [RECIPE_ID] });
  const personalized = await recommendRecipesForUser(
    personalizedClient,
    OWNER_ID,
    5,
  );
  assert.equal(personalized.mode, "personalized_pgvector");
  assert.equal(personalized.recipes[0]?.id, RECIPE_ID_2);

  const newUserClient = createMockSupabase({ likedIds: [] });
  const fallback = await recommendRecipesForUser(newUserClient, OWNER_ID, 5);
  assert.equal(fallback.mode, "fallback_popular");
});

test("suggestRecipeTags returns AI tags or rule-based fallback requiring user review", async () => {
  const aiResult = await suggestRecipeTags(
    { title: "Spicy Harissa Chickpeas", ingredients: ["chickpeas"] },
    configuredProvider,
  );
  assert.equal(aiResult.source, "ai_model");
  assert.equal(aiResult.requiresReview, true);
  assert.deepEqual(aiResult.tags, ["spicy", "plant-forward", "quick-meal"]);

  const fallbackResult = await suggestRecipeTags(
    {
      title: "Quick Garlic Pasta",
      ingredients: ["spaghetti", "chili flakes"],
    },
    unconfiguredProvider,
  );
  assert.equal(fallbackResult.source, "rule_based_fallback");
  assert.equal(fallbackResult.requiresReview, true);
  assert.ok(fallbackResult.tags.includes("pasta"));
});

test("suggestRecipesFromIngredients refuses to fake output when unconfigured", async () => {
  await assert.rejects(
    () =>
      suggestRecipesFromIngredients(
        { ingredients: ["chickpeas", "garlic"] },
        unconfiguredProvider,
      ),
    (err: unknown) => err instanceof AuthAppError && err.status === 503,
  );

  const result = await suggestRecipesFromIngredients(
    { ingredients: ["chickpeas", "garlic"] },
    configuredProvider,
  );
  assert.equal(result.generated, true);
  assert.match(result.disclaimer, /AI-generated/);
});
