import { AuthAppError } from "../auth/errors.ts";
import { isOwnedStoragePath } from "../supabase/storage.ts";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface CreateCommentInput {
  content: string;
  parentId: string | null;
}

export interface UpdateCommentInput {
  content: string;
}

export interface CreateReviewInput {
  rating: number;
  body: string | null;
  imageUrl: string | null;
  imagePath: string | null;
}

export interface UpdateReviewInput {
  rating?: number;
  body?: string | null;
  imageUrl?: string | null;
  imagePath?: string | null;
}

export interface SendMessageInput {
  recipientId: string;
  content: string;
}

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value);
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

function validateNonEmptyText(
  value: unknown,
  fieldLabel: string,
  maxLength = 2000,
): string {
  if (typeof value !== "string") {
    throw new AuthAppError(`${fieldLabel} is required.`, 400, "BAD_REQUEST");
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new AuthAppError(
      `${fieldLabel} cannot be empty.`,
      400,
      "BAD_REQUEST",
    );
  }
  if (trimmed.length > maxLength) {
    throw new AuthAppError(
      `${fieldLabel} must be ${maxLength} characters or fewer.`,
      400,
      "BAD_REQUEST",
    );
  }
  return trimmed;
}

function validateRating(value: unknown): number {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new AuthAppError(
      "Rating must be an integer between 1 and 5.",
      400,
      "BAD_REQUEST",
    );
  }
  if (value < 1 || value > 5) {
    throw new AuthAppError(
      "Rating must be between 1 and 5.",
      400,
      "BAD_REQUEST",
    );
  }
  return value;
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

function validateReviewImagePath(value: unknown, userId: string): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") {
    throw new AuthAppError("Image path must be a string.", 400, "BAD_REQUEST");
  }
  const trimmed = value.trim();
  if (!isOwnedStoragePath(userId, trimmed)) {
    throw new AuthAppError(
      "Review image path must be scoped under your own user storage folder.",
      400,
      "BAD_REQUEST",
    );
  }
  return trimmed;
}

export function validateCommentInput(raw: unknown): CreateCommentInput {
  const body = asRecord(raw);
  const content = validateNonEmptyText(body.content, "Comment content");

  let parentId: string | null = null;
  if (body.parentId !== undefined && body.parentId !== null && body.parentId !== "") {
    if (typeof body.parentId !== "string" || !isUuid(body.parentId)) {
      throw new AuthAppError(
        "parentId must be a valid UUID.",
        400,
        "BAD_REQUEST",
      );
    }
    parentId = body.parentId;
  }

  return { content, parentId };
}

export function validateCommentUpdateInput(raw: unknown): UpdateCommentInput {
  const body = asRecord(raw);
  return {
    content: validateNonEmptyText(body.content, "Comment content"),
  };
}

export function validateCreateReviewInput(
  raw: unknown,
  authenticatedUserId: string,
): CreateReviewInput {
  const body = asRecord(raw);
  const rating = validateRating(body.rating);

  let reviewBody: string | null = null;
  if (body.body !== undefined && body.body !== null) {
    if (typeof body.body !== "string") {
      throw new AuthAppError(
        "Review body must be a string or null.",
        400,
        "BAD_REQUEST",
      );
    }
    const trimmed = body.body.trim();
    if (trimmed.length > 2000) {
      throw new AuthAppError(
        "Review body must be 2000 characters or fewer.",
        400,
        "BAD_REQUEST",
      );
    }
    reviewBody = trimmed || null;
  }

  const imageUrl = validateImageUrl(body.imageUrl);
  const imagePath = validateReviewImagePath(body.imagePath, authenticatedUserId);

  return { rating, body: reviewBody, imageUrl, imagePath };
}

export function validateUpdateReviewInput(
  raw: unknown,
  authenticatedUserId: string,
): UpdateReviewInput {
  const body = asRecord(raw);
  const update: UpdateReviewInput = {};

  if (body.rating !== undefined) {
    update.rating = validateRating(body.rating);
  }

  if (body.body !== undefined) {
    if (body.body === null) {
      update.body = null;
    } else if (typeof body.body === "string") {
      const trimmed = body.body.trim();
      if (trimmed.length > 2000) {
        throw new AuthAppError(
          "Review body must be 2000 characters or fewer.",
          400,
          "BAD_REQUEST",
        );
      }
      update.body = trimmed || null;
    } else {
      throw new AuthAppError(
        "Review body must be a string or null.",
        400,
        "BAD_REQUEST",
      );
    }
  }

  if (body.imageUrl !== undefined) {
    update.imageUrl = validateImageUrl(body.imageUrl);
  }

  if (body.imagePath !== undefined) {
    update.imagePath = validateReviewImagePath(
      body.imagePath,
      authenticatedUserId,
    );
  }

  if (Object.keys(update).length === 0) {
    throw new AuthAppError(
      "At least one updatable review field is required.",
      400,
      "BAD_REQUEST",
    );
  }

  return update;
}

export function validateSendMessageInput(
  raw: unknown,
  authenticatedUserId: string,
): SendMessageInput {
  const body = asRecord(raw);
  if (typeof body.recipientId !== "string" || !isUuid(body.recipientId)) {
    throw new AuthAppError(
      "recipientId must be a valid UUID.",
      400,
      "BAD_REQUEST",
    );
  }

  if (body.recipientId === authenticatedUserId) {
    throw new AuthAppError(
      "You cannot send a message to yourself.",
      400,
      "BAD_REQUEST",
    );
  }

  const content = validateNonEmptyText(body.content, "Message content");

  return {
    recipientId: body.recipientId,
    content,
  };
}
