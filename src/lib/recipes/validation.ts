import { AuthAppError } from "../auth/errors.ts";
import { isOwnedStoragePath } from "../supabase/storage.ts";
import type { Json, RecipeDifficulty } from "../../types/database.ts";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VALID_DIFFICULTIES: readonly RecipeDifficulty[] = [
  "easy",
  "medium",
  "hard",
];

export const RECIPE_CATEGORIES = [
  { value: "weeknight-dinners", label: "Weeknight Dinners" },
  { value: "artisan-baking", label: "Artisan Baking" },
  { value: "plant-forward", label: "Plant-Forward" },
  { value: "global-street-food", label: "Global Street Food" },
  { value: "slow-simmered", label: "Slow & Simmered" },
  { value: "morning-table", label: "Morning Table" },
  { value: "desserts", label: "Desserts & Pastries" },
  { value: "general", label: "General" },
] as const;

export type RecipeSortOption =
  | "newest"
  | "oldest"
  | "prep_time_asc"
  | "prep_time_desc"
  | "title_asc"
  | "title_desc"
  | "cook_time_asc"
  | "cook_time_desc"
  | "servings_asc"
  | "servings_desc";

export interface CreateRecipeInput {
  title: string;
  description: string | null;
  category: string;
  ingredients: Json;
  instructions: Json;
  prepTimeMinutes: number | null;
  cookTimeMinutes: number | null;
  servings: number | null;
  difficulty: RecipeDifficulty;
  imageUrl: string | null;
  imagePath: string | null;
  isPublished: boolean;
}

export interface UpdateRecipeInput {
  title?: string;
  description?: string | null;
  category?: string;
  ingredients?: Json;
  instructions?: Json;
  prepTimeMinutes?: number | null;
  cookTimeMinutes?: number | null;
  servings?: number | null;
  difficulty?: RecipeDifficulty;
  imageUrl?: string | null;
  imagePath?: string | null;
  isPublished?: boolean;
}

export interface RecipeListQuery {
  q?: string;
  category?: string;
  difficulty?: RecipeDifficulty;
  maxPrepTime?: number;
  maxCookTime?: number;
  minServings?: number;
  authorId?: string;
  includeDrafts: boolean;
  sort: RecipeSortOption;
  page: number;
  limit: number;
}

function asRecord(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new AuthAppError(
      "Request body must be a JSON object.",
      400,
      "BAD_REQUEST",
    );
  }
  return raw as Record<string, unknown>;
}

function validateTitle(value: unknown): string {
  if (typeof value !== "string") {
    throw new AuthAppError("Recipe title is required.", 400, "BAD_REQUEST");
  }
  const trimmed = value.trim();
  if (trimmed.length < 3 || trimmed.length > 120) {
    throw new AuthAppError(
      "Recipe title must be between 3 and 120 characters.",
      400,
      "BAD_REQUEST",
    );
  }
  return trimmed;
}

function validateDescription(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") {
    throw new AuthAppError(
      "Recipe description must be a string or null.",
      400,
      "BAD_REQUEST",
    );
  }
  const trimmed = value.trim();
  if (trimmed.length > 2000) {
    throw new AuthAppError(
      "Recipe description must be 2000 characters or fewer.",
      400,
      "BAD_REQUEST",
    );
  }
  return trimmed || null;
}

function validateCategory(value: unknown): string {
  if (typeof value !== "string") {
    throw new AuthAppError("Recipe category is required.", 400, "BAD_REQUEST");
  }
  const trimmed = value.trim().toLowerCase();
  if (trimmed.length < 2 || trimmed.length > 50) {
    throw new AuthAppError(
      "Recipe category must be between 2 and 50 characters.",
      400,
      "BAD_REQUEST",
    );
  }
  return trimmed;
}

function validateStringOrObjectList(
  value: unknown,
  fieldName: "ingredients" | "instructions",
): Json {
  if (!Array.isArray(value) || value.length === 0) {
    throw new AuthAppError(
      `Recipe ${fieldName} must be a non-empty array.`,
      400,
      "BAD_REQUEST",
    );
  }
  if (value.length > 100) {
    throw new AuthAppError(
      `Recipe ${fieldName} cannot exceed 100 items.`,
      400,
      "BAD_REQUEST",
    );
  }

  const sanitized: Json[] = value.map((item, index) => {
    if (typeof item === "string") {
      const trimmed = item.trim();
      if (!trimmed) {
        throw new AuthAppError(
          `Item ${index + 1} in ${fieldName} cannot be empty.`,
          400,
          "BAD_REQUEST",
        );
      }
      return trimmed;
    }

    if (item && typeof item === "object" && !Array.isArray(item)) {
      return item as Json;
    }

    throw new AuthAppError(
      `Invalid entry at position ${index + 1} in ${fieldName}.`,
      400,
      "BAD_REQUEST",
    );
  });

  return sanitized;
}

function validateOptionalInt(
  value: unknown,
  fieldName: string,
  min: number,
  max: number,
): number | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new AuthAppError(
      `${fieldName} must be an integer.`,
      400,
      "BAD_REQUEST",
    );
  }
  if (value < min || value > max) {
    throw new AuthAppError(
      `${fieldName} must be between ${min} and ${max}.`,
      400,
      "BAD_REQUEST",
    );
  }
  return value;
}

function validateDifficulty(value: unknown): RecipeDifficulty {
  if (value === undefined || value === null) return "medium";
  if (
    typeof value !== "string" ||
    !VALID_DIFFICULTIES.includes(value as RecipeDifficulty)
  ) {
    throw new AuthAppError(
      "Difficulty must be one of: easy, medium, hard.",
      400,
      "BAD_REQUEST",
    );
  }
  return value as RecipeDifficulty;
}

function validateImageUrl(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") {
    throw new AuthAppError("Image URL must be a string.", 400, "BAD_REQUEST");
  }
  const trimmed = value.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      throw new AuthAppError(
        "Image URL must use http or https.",
        400,
        "BAD_REQUEST",
      );
    }
    return parsed.toString();
  } catch (err) {
    if (err instanceof AuthAppError) throw err;
    throw new AuthAppError("Image URL must be a valid URL.", 400, "BAD_REQUEST");
  }
}

function validateImagePath(value: unknown, userId: string): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") {
    throw new AuthAppError("Image path must be a string.", 400, "BAD_REQUEST");
  }
  const trimmed = value.trim();
  if (!isOwnedStoragePath(userId, trimmed)) {
    throw new AuthAppError(
      "Image path must be scoped under your own user storage folder.",
      400,
      "BAD_REQUEST",
    );
  }
  return trimmed;
}

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

export function generateRecipeSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  const suffix = Math.random().toString(36).slice(2, 8);
  return `${base || "recipe"}-${suffix}`;
}

export function validateCreateRecipeInput(
  raw: unknown,
  authenticatedUserId: string,
): CreateRecipeInput {
  const body = asRecord(raw);

  const title = validateTitle(body.title);
  const description = validateDescription(body.description);
  const category = validateCategory(body.category);
  const ingredients = validateStringOrObjectList(body.ingredients, "ingredients");
  const instructions = validateStringOrObjectList(
    body.instructions,
    "instructions",
  );
  const prepTimeMinutes = validateOptionalInt(
    body.prepTimeMinutes,
    "Preparation time",
    0,
    1440,
  );
  const cookTimeMinutes = validateOptionalInt(
    body.cookTimeMinutes,
    "Cooking time",
    0,
    1440,
  );
  const servings = validateOptionalInt(body.servings, "Servings", 1, 100);
  const difficulty = validateDifficulty(body.difficulty);
  const imageUrl = validateImageUrl(body.imageUrl);
  const imagePath = validateImagePath(body.imagePath, authenticatedUserId);

  let isPublished = true;
  if (body.isPublished !== undefined) {
    if (typeof body.isPublished !== "boolean") {
      throw new AuthAppError(
        "isPublished must be a boolean.",
        400,
        "BAD_REQUEST",
      );
    }
    isPublished = body.isPublished;
  }

  return {
    title,
    description,
    category,
    ingredients,
    instructions,
    prepTimeMinutes,
    cookTimeMinutes,
    servings,
    difficulty,
    imageUrl,
    imagePath,
    isPublished,
  };
}

export function validateUpdateRecipeInput(
  raw: unknown,
  authenticatedUserId: string,
): UpdateRecipeInput {
  const body = asRecord(raw);
  const update: UpdateRecipeInput = {};

  if (body.title !== undefined) update.title = validateTitle(body.title);
  if (body.description !== undefined) {
    update.description = validateDescription(body.description);
  }
  if (body.category !== undefined) {
    update.category = validateCategory(body.category);
  }
  if (body.ingredients !== undefined) {
    update.ingredients = validateStringOrObjectList(
      body.ingredients,
      "ingredients",
    );
  }
  if (body.instructions !== undefined) {
    update.instructions = validateStringOrObjectList(
      body.instructions,
      "instructions",
    );
  }
  if (body.prepTimeMinutes !== undefined) {
    update.prepTimeMinutes = validateOptionalInt(
      body.prepTimeMinutes,
      "Preparation time",
      0,
      1440,
    );
  }
  if (body.cookTimeMinutes !== undefined) {
    update.cookTimeMinutes = validateOptionalInt(
      body.cookTimeMinutes,
      "Cooking time",
      0,
      1440,
    );
  }
  if (body.servings !== undefined) {
    update.servings = validateOptionalInt(body.servings, "Servings", 1, 100);
  }
  if (body.difficulty !== undefined) {
    update.difficulty = validateDifficulty(body.difficulty);
  }
  if (body.imageUrl !== undefined) {
    update.imageUrl = validateImageUrl(body.imageUrl);
  }
  if (body.imagePath !== undefined) {
    update.imagePath = validateImagePath(body.imagePath, authenticatedUserId);
  }
  if (body.isPublished !== undefined) {
    if (typeof body.isPublished !== "boolean") {
      throw new AuthAppError(
        "isPublished must be a boolean.",
        400,
        "BAD_REQUEST",
      );
    }
    update.isPublished = body.isPublished;
  }

  if (Object.keys(update).length === 0) {
    throw new AuthAppError(
      "At least one updatable recipe field is required.",
      400,
      "BAD_REQUEST",
    );
  }

  return update;
}

export function sanitizeSearchTerm(raw: string): string {
  return raw.replace(/[%_,()]/g, " ").trim().slice(0, 100);
}

function parseTimeLimit(params: URLSearchParams, key: "maxPrepTime" | "maxCookTime") {
  const value = params.get(key);
  if (value === null || value === "") return undefined;
  const minutes = Number(value);
  if (!value.trim() || !Number.isInteger(minutes) || minutes < 0 || minutes > 1440) {
    throw new AuthAppError(
      key + " must be an integer between 0 and 1440.",
      400,
      "BAD_REQUEST",
    );
  }
  return minutes;
}

export function parseRecipeListQuery(
  searchParams: URLSearchParams,
): RecipeListQuery {
  const rawQ = searchParams.get("q");
  const q = rawQ ? sanitizeSearchTerm(rawQ) || undefined : undefined;

  const rawCategory = searchParams.get("category")?.trim().toLowerCase();
  const category = rawCategory || undefined;

  const rawDifficulty = searchParams.get("difficulty")?.trim().toLowerCase();
  let difficulty: RecipeDifficulty | undefined;
  if (rawDifficulty) {
    if (!VALID_DIFFICULTIES.includes(rawDifficulty as RecipeDifficulty)) {
      throw new AuthAppError(
        "Invalid difficulty filter. Use easy, medium, or hard.",
        400,
        "BAD_REQUEST",
      );
    }
    difficulty = rawDifficulty as RecipeDifficulty;
  }

  const servings = searchParams.get("minServings");
  const minServings = servings
    ? validateOptionalInt(Number(servings), "Minimum servings", 1, 100) ?? undefined
    : undefined;

  const rawAuthorId = searchParams.get("authorId")?.trim();
  let authorId: string | undefined;
  if (rawAuthorId) {
    if (!isUuid(rawAuthorId)) {
      throw new AuthAppError("Invalid authorId format.", 400, "BAD_REQUEST");
    }
    authorId = rawAuthorId;
  }

  const includeDrafts = searchParams.get("includeDrafts") === "true";

  const rawSort = searchParams.get("sort") ?? "newest";
  const validSorts: RecipeSortOption[] = [
    "newest",
    "oldest",
    "prep_time_asc",
    "prep_time_desc",
    "title_asc",
    "title_desc",
    "cook_time_asc",
    "cook_time_desc",
    "servings_asc",
    "servings_desc",
  ];
  if (!validSorts.includes(rawSort as RecipeSortOption)) {
    throw new AuthAppError("Invalid sort option.", 400, "BAD_REQUEST");
  }

  const rawPage = Number(searchParams.get("page") ?? "1");
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const rawLimit = Number(searchParams.get("limit") ?? "12");
  const limit =
    Number.isInteger(rawLimit) && rawLimit >= 1 && rawLimit <= 50
      ? rawLimit
      : 12;

  return {
    q,
    category,
    difficulty,
    maxPrepTime: parseTimeLimit(searchParams, "maxPrepTime"),
    maxCookTime: parseTimeLimit(searchParams, "maxCookTime"),
    minServings,
    authorId,
    includeDrafts,
    sort: rawSort as RecipeSortOption,
    page,
    limit,
  };
}
