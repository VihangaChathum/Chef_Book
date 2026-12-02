export type AuthErrorCode =
  | "BAD_REQUEST"
  | "UNAUTHORIZED"
  | "SESSION_EXPIRED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "EMAIL_NOT_CONFIRMED"
  | "INTERNAL_ERROR";

/**
 * Structured application error for authentication and authorization flows.
 */
export class AuthAppError extends Error {
  readonly status: number;
  readonly code: AuthErrorCode;

  constructor(message: string, status: number, code: AuthErrorCode) {
    super(message);
    this.name = "AuthAppError";
    this.status = status;
    this.code = code;
  }
}

export interface SupabaseLikeError {
  message?: string;
  code?: string;
  status?: number;
  name?: string;
}

/**
 * Maps Supabase Auth or PostgREST errors to safe HTTP responses without
 * exposing internal implementation details.
 */
export function mapSupabaseAuthError(error: SupabaseLikeError): AuthAppError {
  const message = (error.message ?? "").toLowerCase();
  const code = (error.code ?? "").toLowerCase();
  const name = (error.name ?? "").toLowerCase();

  if (
    name === "authsessionmissingerror" ||
    code === "session_expired" ||
    code === "refresh_token_not_found" ||
    message.includes("jwt expired") ||
    message.includes("session missing") ||
    message.includes("refresh token not found") ||
    message.includes("invalid refresh token")
  ) {
    return new AuthAppError(
      "Your session has expired or is invalid. Please log in again.",
      401,
      "SESSION_EXPIRED",
    );
  }

  if (
    message.includes("invalid login credentials") ||
    code === "invalid_credentials"
  ) {
    return new AuthAppError(
      "Invalid email or password.",
      401,
      "UNAUTHORIZED",
    );
  }

  if (
    message.includes("email not confirmed") ||
    code === "email_not_confirmed"
  ) {
    return new AuthAppError(
      "Please confirm your email address before logging in.",
      403,
      "EMAIL_NOT_CONFIRMED",
    );
  }

  if (
    message.includes("user already registered") ||
    code === "user_already_exists" ||
    code === "23505"
  ) {
    return new AuthAppError(
      "An account or username with these details already exists.",
      409,
      "CONFLICT",
    );
  }

  if (
    code === "weak_password" ||
    message.includes("password should be at least")
  ) {
    return new AuthAppError(
      "Password does not meet minimum security requirements.",
      400,
      "BAD_REQUEST",
    );
  }

  if (error.status === 403 || code === "42501") {
    return new AuthAppError(
      "You do not have permission to perform this action.",
      403,
      "FORBIDDEN",
    );
  }

  return new AuthAppError(
    "Authentication service error. Please try again.",
    error.status && error.status >= 400 && error.status < 500 ? error.status : 500,
    "INTERNAL_ERROR",
  );
}
