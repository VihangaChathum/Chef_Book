export type AuthErrorCode =
  | "BAD_REQUEST"
  | "UNAUTHORIZED"
  | "SESSION_EXPIRED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "EMAIL_NOT_CONFIRMED"
  | "SERVICE_UNAVAILABLE"
  | "INTERNAL_ERROR";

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
    return new AuthAppError("Invalid email or password.", 401, "UNAUTHORIZED");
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
      "A record with these unique details already exists.",
      409,
      "CONFLICT",
    );
  }

  if (error.status === 403 || code === "42501") {
    return new AuthAppError(
      "You do not have permission to perform this action.",
      403,
      "FORBIDDEN",
    );
  }

  if (code === "pgrst116") {
    return new AuthAppError("Requested resource was not found.", 404, "NOT_FOUND");
  }

  return new AuthAppError(
    "Database or authentication service error.",
    error.status && error.status >= 400 && error.status < 500 ? error.status : 500,
    "INTERNAL_ERROR",
  );
}
