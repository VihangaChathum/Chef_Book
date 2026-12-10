import { AuthAppError } from "./errors.ts";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,30}$/;

export const SIGN_UP_PASSWORD_REQUIREMENTS =
  "Use at least 8 characters, including an uppercase letter, a lowercase letter, a number, and a symbol.";

export interface SignUpInput {
  email: string;
  password: string;
  username: string;
  fullName?: string | null;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface ProfileUpdateInput {
  username?: string;
  fullName?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
}

function asNonEmptyRecord(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new AuthAppError("Request body must be a JSON object.", 400, "BAD_REQUEST");
  }
  return raw as Record<string, unknown>;
}

function normalizeEmail(value: unknown): string {
  if (typeof value !== "string") {
    throw new AuthAppError("Email is required.", 400, "BAD_REQUEST");
  }
  const email = value.trim().toLowerCase();
  if (!EMAIL_REGEX.test(email) || email.length > 254) {
    throw new AuthAppError("Please provide a valid email address.", 400, "BAD_REQUEST");
  }
  return email;
}

export function getSignUpPasswordError(password: string): string | undefined {
  if (password.length > 128) {
    return "Password must be 128 characters or fewer.";
  }
  if (
    [...password].length < 8 ||
    !/\p{Lu}/u.test(password) ||
    !/\p{Ll}/u.test(password) ||
    !/\p{Nd}/u.test(password) ||
    !/[\p{P}\p{S}]/u.test(password)
  ) {
    return SIGN_UP_PASSWORD_REQUIREMENTS;
  }
}

export function validateUsername(value: unknown): string {
  if (typeof value !== "string") {
    throw new AuthAppError("Username is required.", 400, "BAD_REQUEST");
  }
  const username = value.trim();
  if (!USERNAME_REGEX.test(username)) {
    throw new AuthAppError(
      "Username must be 3-30 characters and contain only letters, numbers, and underscores.",
      400,
      "BAD_REQUEST",
    );
  }
  return username;
}

function validateSafeUrl(value: string): string {
  const trimmed = value.trim();
  if (trimmed === "") {
    return "";
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      throw new AuthAppError(
        "Avatar URL must use http or https.",
        400,
        "BAD_REQUEST",
      );
    }
    return parsed.toString();
  } catch (err) {
    if (err instanceof AuthAppError) throw err;
    throw new AuthAppError("Avatar URL must be a valid URL.", 400, "BAD_REQUEST");
  }
}

export function validateSignUpInput(raw: unknown): SignUpInput {
  const body = asNonEmptyRecord(raw);
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";
  const passwordError = getSignUpPasswordError(password);
  if (passwordError) {
    throw new AuthAppError(passwordError, 400, "BAD_REQUEST");
  }
  const username = validateUsername(body.username);

  let fullName: string | null = null;
  if (body.fullName !== undefined && body.fullName !== null) {
    if (typeof body.fullName !== "string") {
      throw new AuthAppError("Full name must be a string.", 400, "BAD_REQUEST");
    }
    const trimmed = body.fullName.trim();
    if (trimmed.length > 100) {
      throw new AuthAppError(
        "Full name must be 100 characters or fewer.",
        400,
        "BAD_REQUEST",
      );
    }
    fullName = trimmed || null;
  }

  return { email, password, username, fullName };
}

export function validateLoginInput(raw: unknown): LoginInput {
  const body = asNonEmptyRecord(raw);
  const email = normalizeEmail(body.email);
  if (typeof body.password !== "string" || body.password.length === 0) {
    throw new AuthAppError("Password is required.", 400, "BAD_REQUEST");
  }
  return { email, password: body.password };
}

/**
 * Validates profile updates. Intentionally ignores any client-supplied user ID
 * so callers can only update the authenticated user's own profile.
 */
export function validateProfileUpdateInput(raw: unknown): ProfileUpdateInput {
  const body = asNonEmptyRecord(raw);
  const update: ProfileUpdateInput = {};

  if (body.username !== undefined) {
    update.username = validateUsername(body.username);
  }

  if (body.fullName !== undefined) {
    if (body.fullName === null) {
      update.fullName = null;
    } else if (typeof body.fullName === "string") {
      const trimmed = body.fullName.trim();
      if (trimmed.length > 100) {
        throw new AuthAppError(
          "Full name must be 100 characters or fewer.",
          400,
          "BAD_REQUEST",
        );
      }
      update.fullName = trimmed || null;
    } else {
      throw new AuthAppError("Full name must be a string or null.", 400, "BAD_REQUEST");
    }
  }

  if (body.bio !== undefined) {
    if (body.bio === null) {
      update.bio = null;
    } else if (typeof body.bio === "string") {
      const trimmed = body.bio.trim();
      if (trimmed.length > 500) {
        throw new AuthAppError(
          "Bio must be 500 characters or fewer.",
          400,
          "BAD_REQUEST",
        );
      }
      update.bio = trimmed || null;
    } else {
      throw new AuthAppError("Bio must be a string or null.", 400, "BAD_REQUEST");
    }
  }

  if (body.avatarUrl !== undefined) {
    if (body.avatarUrl === null) {
      update.avatarUrl = null;
    } else if (typeof body.avatarUrl === "string") {
      const safe = validateSafeUrl(body.avatarUrl);
      update.avatarUrl = safe || null;
    } else {
      throw new AuthAppError("Avatar URL must be a string or null.", 400, "BAD_REQUEST");
    }
  }

  if (Object.keys(update).length === 0) {
    throw new AuthAppError(
      "At least one updatable profile field is required.",
      400,
      "BAD_REQUEST",
    );
  }

  return update;
}
