import assert from "node:assert/strict";
import test from "node:test";
import { AuthAppError } from "../src/lib/auth/errors.ts";
import {
  createRecipe,
  deleteRecipe,
  getRecipeByIdentifier,
  listRecipes,
  updateRecipe,
  type RecipeSupabaseClient,
} from "../src/lib/recipes/service.ts";
import {
  parseRecipeListQuery,
  sanitizeSearchTerm,
  validateCreateRecipeInput,
  validateUpdateRecipeInput,
} from "../src/lib/recipes/validation.ts";
import type { RecipeRow } from "../src/types/database.ts";

const OWNER_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_USER_ID = "22222222-2222-4222-8222-222222222222";
const RECIPE_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

const baseRecipe: RecipeRow = {
  id: RECIPE_ID,
  author_id: OWNER_ID,
  title: "Roasted Tomato Pasta",
  slug: "roasted-tomato-pasta-abc123",
  description: "Sweet cherry tomatoes roasted with garlic and basil.",
  category: "weeknight-dinners",
  ingredients: ["400g spaghetti", "500g cherry tomatoes"],
  instructions: ["Roast tomatoes", "Toss with pasta"],
  prep_time_minutes: 10,
  cook_time_minutes: 25,
  servings: 4,
  difficulty: "easy",
  image_url: "https://example.supabase.co/storage/v1/object/public/recipe-images/11111111/pasta.jpg",
  image_path: `${OWNER_ID}/pasta.jpg`,
  is_published: true,
  created_at: "2026-12-02T00:00:00Z",
  updated_at: "2026-12-02T00:00:00Z",
};

function createMockRecipeClient(options?: {
  singleRecipe?: RecipeRow | null;
  listRows?: RecipeRow[];
  totalCount?: number;
  onMinimum?: (column: string, value: number) => void;
  onLimit?: (column: string, minutes: number) => void;
  onOrder?: (column: string, ascending: boolean) => void;
  onInsert?: (values: unknown) => void;
  onStorageRemove?: (bucket: string, paths: string[]) => void;
}): RecipeSupabaseClient {
  const recordedFilters: Array<{ op: string; args: unknown[] }> = [];

  const filterBuilder = {
    eq(col: string, val: unknown) {
      recordedFilters.push({ op: "eq", args: [col, val] });
      return filterBuilder;
    },
    gte(col: string, val: number) {
      options?.onMinimum?.(col, val);
      return filterBuilder;
    },
    lte(col: string, val: number) {
      options?.onLimit?.(col, val);
      recordedFilters.push({ op: "lte", args: [col, val] });
      return filterBuilder;
    },
    or(filters: string) {
      recordedFilters.push({ op: "or", args: [filters] });
      return filterBuilder;
    },
    order(col: string, opts: { ascending: boolean; nullsFirst?: boolean }) {
      options?.onOrder?.(col, opts.ascending);
      recordedFilters.push({ op: "order", args: [col, opts] });
      return filterBuilder;
    },
    async range() {
      return {
        data: options?.listRows ?? [],
        count: options?.totalCount ?? (options?.listRows?.length ?? 0),
        error: null,
      };
    },
    async maybeSingle() {
      return {
        data: options?.singleRecipe ?? null,
        error: null,
      };
    },
  };

  return {
    from: () => ({
      select: () => filterBuilder,
      insert: (values) => {
        options?.onInsert?.(values);
        return {
          select: () => ({
            single: async () => ({
              data: { ...baseRecipe, ...(values as Partial<RecipeRow>) },
              error: null,
            }),
          }),
        };
      },
      update: (values) => ({
        eq: () => ({
          eq: () => ({
            select: () => ({
              single: async () => ({
                data: { ...baseRecipe, ...(values as Partial<RecipeRow>) },
                error: null,
              }),
            }),
          }),
        }),
      }),
      delete: () => ({
        eq: () => ({
          eq: async () => ({ error: null }),
        }),
      }),
    }),
    storage: {
      from: (bucket) => ({
        remove: async (paths) => {
          options?.onStorageRemove?.(bucket, paths);
          return { error: null };
        },
      }),
    },
  };
}

test("validateCreateRecipeInput validates fields and user-scoped storage path", () => {
  const result = validateCreateRecipeInput(
    {
      title: "  Garlic Butter Gnocchi ",
      description: "Quick skillet dinner",
      category: "Weeknight-Dinners",
      ingredients: ["500g gnocchi", "2 tbsp butter"],
      instructions: ["Brown butter", "Sear gnocchi"],
      prepTimeMinutes: 10,
      cookTimeMinutes: 15,
      servings: 2,
      difficulty: "easy",
      imagePath: `${OWNER_ID}/gnocchi.webp`,
    },
    OWNER_ID,
  );

  assert.equal(result.title, "Garlic Butter Gnocchi");
  assert.equal(result.category, "weeknight-dinners");
  assert.equal(result.imagePath, `${OWNER_ID}/gnocchi.webp`);
  assert.equal(result.isPublished, true);
});

test("validateCreateRecipeInput rejects unowned storage paths and empty ingredients", () => {
  assert.throws(
    () =>
      validateCreateRecipeInput(
        {
          title: "Pasta",
          category: "pasta",
          ingredients: ["pasta"],
          instructions: ["boil"],
          imagePath: `${OTHER_USER_ID}/stolen.jpg`,
        },
        OWNER_ID,
      ),
    (err: unknown) => err instanceof AuthAppError && err.status === 400,
  );

  assert.throws(
    () =>
      validateCreateRecipeInput(
        {
          title: "Pasta",
          category: "pasta",
          ingredients: [],
          instructions: ["boil"],
        },
        OWNER_ID,
      ),
    (err: unknown) => err instanceof AuthAppError && err.status === 400,
  );
});

test("validateUpdateRecipeInput requires at least one updatable field", () => {
  assert.throws(
    () => validateUpdateRecipeInput({}, OWNER_ID),
    (err: unknown) => err instanceof AuthAppError && err.status === 400,
  );

  const partial = validateUpdateRecipeInput({ servings: 6 }, OWNER_ID);
  assert.deepEqual(partial, { servings: 6 });
});

test("parseRecipeListQuery parses filters, pagination, and sanitizes search", () => {
  assert.equal(sanitizeSearchTerm("pasta, (garlic)%_"), "pasta   garlic");

  const params = new URLSearchParams({
    q: "tomato",
    category: "Pasta",
    difficulty: "easy",
    maxPrepTime: "30",
    maxCookTime: "20",
    minServings: "6",
    sort: "prep_time_asc",
    page: "2",
    limit: "10",
  });

  const query = parseRecipeListQuery(params);
  assert.deepEqual(query, {
    q: "tomato",
    category: "pasta",
    difficulty: "easy",
    maxPrepTime: 30,
    maxCookTime: 20,
    minServings: 6,
    authorId: undefined,
    includeDrafts: false,
    sort: "prep_time_asc",
    page: 2,
    limit: 10,
  });

  assert.throws(
    () => parseRecipeListQuery(new URLSearchParams({ sort: "invalid" })),
    (err: unknown) => err instanceof AuthAppError && err.status === 400,
  );
});

test("createRecipe sets author_id from authenticated user and generates slug", async () => {
  let insertedAuthorId = "";
  let insertedSlug = "";
  const client = createMockRecipeClient({
    onInsert: (values) => {
      const record = values as { author_id: string; slug: string };
      insertedAuthorId = record.author_id;
      insertedSlug = record.slug;
    },
  });

  const created = await createRecipe(client, OWNER_ID, {
    title: "Crispy Chickpeas",
    category: "plant-forward",
    ingredients: ["1 can chickpeas"],
    instructions: ["Roast at 200C"],
  });

  assert.equal(insertedAuthorId, OWNER_ID);
  assert.match(insertedSlug, /^crispy-chickpeas-[a-z0-9]+$/);
  assert.equal(created.author_id, OWNER_ID);
});

test("listRecipes returns paginated results", async () => {
  const client = createMockRecipeClient({
    listRows: [baseRecipe],
    totalCount: 15,
  });

  const result = await listRecipes(
    client,
    parseRecipeListQuery(new URLSearchParams({ page: "2", limit: "5" })),
  );

  assert.equal(result.recipes.length, 1);
  assert.deepEqual(result.pagination, {
    page: 2,
    limit: 5,
    total: 15,
    totalPages: 3,
  });
});

test("getRecipeByIdentifier enforces draft privacy", async () => {
  const draftRecipe: RecipeRow = { ...baseRecipe, is_published: false };
  const client = createMockRecipeClient({ singleRecipe: draftRecipe });

  const ownerView = await getRecipeByIdentifier(client, RECIPE_ID, OWNER_ID);
  assert.equal(ownerView.id, RECIPE_ID);

  await assert.rejects(
    () => getRecipeByIdentifier(client, RECIPE_ID, OTHER_USER_ID),
    (err: unknown) => err instanceof AuthAppError && err.status === 404,
  );
});

test("updateRecipe enforces ownership", async () => {
  const client = createMockRecipeClient({ singleRecipe: baseRecipe });

  const updated = await updateRecipe(client, RECIPE_ID, OWNER_ID, {
    title: "Updated Roasted Tomato Pasta",
  });
  assert.equal(updated.title, "Updated Roasted Tomato Pasta");

  await assert.rejects(
    () =>
      updateRecipe(client, RECIPE_ID, OTHER_USER_ID, {
        title: "Hijacked Title",
      }),
    (err: unknown) =>
      err instanceof AuthAppError &&
      err.status === 403 &&
      err.code === "FORBIDDEN",
  );
});

test("deleteRecipe enforces ownership and removes storage image", async () => {
  let removedBucket = "";
  let removedPaths: string[] = [];

  const client = createMockRecipeClient({
    singleRecipe: baseRecipe,
    onStorageRemove: (bucket, paths) => {
      removedBucket = bucket;
      removedPaths = paths;
    },
  });

  await assert.rejects(
    () => deleteRecipe(client, RECIPE_ID, OTHER_USER_ID),
    (err: unknown) =>
      err instanceof AuthAppError &&
      err.status === 403 &&
      err.code === "FORBIDDEN",
  );

  const deleted = await deleteRecipe(client, RECIPE_ID, OWNER_ID);
  assert.equal(deleted.deletedId, RECIPE_ID);
  assert.equal(removedBucket, "recipe-images");
  assert.deepEqual(removedPaths, [`${OWNER_ID}/pasta.jpg`]);
});

test("discovery sorts break ties by recipe ID for stable pages", async () => {
  for (const [sort, column, ascending] of [
    ["cook_time_asc", "cook_time_minutes", true],
    ["cook_time_desc", "cook_time_minutes", false],
    ["title_desc", "title", false],
    ["servings_asc", "servings", true],
    ["servings_desc", "servings", false],
    ["newest", "created_at", false],
  ] as const) {
    const order: [string, boolean][] = [];
    const client = createMockRecipeClient({
      onOrder: (field, direction) => order.push([field, direction]),
    });
    await listRecipes(client, parseRecipeListQuery(new URLSearchParams({ sort })));
    assert.deepEqual(order, [[column, ascending], ["id", true]]);
  }
});

test("cooking limits allow no-cook recipes and reject invalid minutes", () => {
  const parse = (maxCookTime: string) =>
    parseRecipeListQuery(new URLSearchParams({ maxCookTime })).maxCookTime;
  assert.equal(parse(""), undefined);
  assert.equal(parse("0"), 0);
  assert.equal(parse("1440"), 1440);
  for (const value of ["-1", "1441", "3.5", " ", "ten"]) {
    assert.throws(() => parse(value), { status: 400 });
  }
});

test("recipe listings apply both time filters before pagination", async () => {
  const limits: [string, number][] = [];
  const client = createMockRecipeClient({
    onLimit: (column, minutes) => limits.push([column, minutes]),
  });
  const params = new URLSearchParams("maxPrepTime=15&maxCookTime=0");
  await listRecipes(client, parseRecipeListQuery(params));
  assert.deepEqual(limits, [["prep_time_minutes", 15], ["cook_time_minutes", 0]]);
});

test("minimum servings accepts supported party sizes and rejects invalid values", () => {
  const parse = (minServings: string) =>
    parseRecipeListQuery(new URLSearchParams({ minServings })).minServings;
  assert.equal(parse(""), undefined);
  assert.equal(parse("1"), 1);
  assert.equal(parse("100"), 100);
  for (const value of ["0", "-1", "101", "2.5", "four"]) {
    assert.throws(() => parse(value), { status: 400 });
  }
});

test("minimum servings applies only when requested", async () => {
  const calls: [string, number][] = [];
  const client = createMockRecipeClient({
    onMinimum: (column, value) => calls.push([column, value]),
  });
  await listRecipes(client, parseRecipeListQuery(new URLSearchParams()));
  assert.deepEqual(calls, []);
  await listRecipes(client, parseRecipeListQuery(new URLSearchParams("minServings=5")));
  assert.deepEqual(calls, [["servings", 5]]);
});
